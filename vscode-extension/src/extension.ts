import * as path from "path";
import * as vscode from "vscode";
import { queryPresets } from "./presets";
import { saveCoverPageFiles, type CoverPageInput } from "./coverGenerator";
import { openCoverPageWebview } from "./webviewPanel";

interface GenerateToolInput extends CoverPageInput {
  outputDir?: string;
  format?: "docx" | "html" | "both";
  openPreview?: boolean;
}

interface ListPresetsToolInput {
  department?: string;
  search?: string;
}

function resolveOutputDir(rawDir?: string): string {
  const workspaceRoot =
    vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || process.cwd();
  if (!rawDir || !rawDir.trim()) return workspaceRoot;
  return path.isAbsolute(rawDir) ? rawDir : path.resolve(workspaceRoot, rawDir);
}

/** Registers VS Code commands, Language Model Tools, and MCP Server Definition Provider. */
export function activate(context: vscode.ExtensionContext) {
  const logoPath = path.join(context.extensionPath, "media", "baust-logo.png");
  const mcpServerPath = path.join(context.extensionPath, "dist", "mcp-server.js");

  context.subscriptions.push(
    vscode.commands.registerCommand("baustCoverPage.openGenerator", () => {
      openCoverPageWebview(context);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("baustCoverPage.copyMcpConfig", async () => {
      const configSnippet = JSON.stringify(
        {
          mcpServers: {
            "baust-coverpage": {
              command: "node",
              args: [mcpServerPath],
            },
          },
        },
        null,
        2
      );
      await vscode.env.clipboard.writeText(configSnippet);
      vscode.window.showInformationMessage(
        "Copied BAUST Cover Page MCP server config to clipboard."
      );
    })
  );

  // Native VS Code Language Model Tools (Copilot Agent Mode & compatible VS Code agents)
  if (vscode.lm && typeof vscode.lm.registerTool === "function") {
    context.subscriptions.push(
      vscode.lm.registerTool<ListPresetsToolInput>("baust_list_presets", {
        async invoke(options) {
          const { department, search } = options.input || {};
          const presets = queryPresets(department, search);
          return new vscode.LanguageModelToolResult([
            new vscode.LanguageModelTextPart(JSON.stringify(presets, null, 2)),
          ]);
        },
      })
    );

    context.subscriptions.push(
      vscode.lm.registerTool<GenerateToolInput>("baust_generate_cover_page", {
        async prepareInvocation(options) {
          const typeLabel = options.input?.type || "cover page";
          return {
            invocationMessage: `Generating BAUST ${typeLabel}...`,
          };
        },
        async invoke(options) {
          const input = options.input;
          const outputDir = resolveOutputDir(input.outputDir);
          const format =
            input.format === "html" || input.format === "both" ? input.format : "docx";

          const saved = await saveCoverPageFiles(input, outputDir, format, logoPath);

          if (input.openPreview) {
            openCoverPageWebview(context, input);
          }

          return new vscode.LanguageModelToolResult([
            new vscode.LanguageModelTextPart(
              JSON.stringify(
                {
                  success: true,
                  outputDir,
                  files: saved.files,
                },
                null,
                2
              )
            ),
          ]);
        },
      })
    );
  }

  // Native VS Code MCP Server Definition Provider (VS Code 1.99+)
  const lmAny = vscode.lm as unknown as {
    registerMcpServerDefinitionProvider?: (
      id: string,
      provider: {
        provideMcpServerDefinitions: () => unknown[];
      }
    ) => vscode.Disposable;
  };
  const vscodeAny = vscode as unknown as {
    McpStdioServerDefinition?: new (
      label: string,
      command: string,
      args: string[]
    ) => unknown;
  };

  if (
    lmAny?.registerMcpServerDefinitionProvider &&
    vscodeAny?.McpStdioServerDefinition
  ) {
    const McpStdioDef = vscodeAny.McpStdioServerDefinition;
    context.subscriptions.push(
      lmAny.registerMcpServerDefinitionProvider("baust-coverpage-mcp", {
        provideMcpServerDefinitions() {
          return [
            new McpStdioDef("BAUST Cover Page Generator", "node", [mcpServerPath]),
          ];
        },
      })
    );
  }
}

export function deactivate() {}
