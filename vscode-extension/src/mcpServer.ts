import * as path from "path";
import * as readline from "readline";
import { queryPresets } from "./presets";
import { saveCoverPageFiles, type CoverPageInput } from "./coverGenerator";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const LOGO_PATH = path.resolve(__dirname, "..", "media", "baust-logo.png");

const MCP_TOOLS = [
  {
    name: "list_baust_presets",
    description:
      "List official BAUST departments, teachers (filterable by department or search query), default courses, and student presets.",
    inputSchema: {
      type: "object",
      properties: {
        department: {
          type: "string",
          description: "Optional department name or abbreviation (e.g. 'CSE', 'EEE').",
        },
        search: {
          type: "string",
          description: "Optional search string to filter teachers by name or designation.",
        },
      },
    },
  },
  {
    name: "generate_baust_cover_page",
    description:
      "Generate a BAUST cover page (lab-report, assignment, project-proposal, project-report, or index-page) as a .docx and/or printable .html file on disk.",
    inputSchema: {
      type: "object",
      required: ["type"],
      properties: {
        type: {
          type: "string",
          enum: ["lab-report", "assignment", "project-proposal", "project-report", "index-page"],
        },
        outputDir: {
          type: "string",
          description: "Target directory path. Defaults to current working directory.",
        },
        format: {
          type: "string",
          enum: ["docx", "html", "both"],
          description: "Output format. Defaults to 'docx'.",
        },
        department: { type: "string" },
        courseTitle: { type: "string" },
        courseNo: { type: "string" },
        experimentNo: { type: "string" },
        experimentName: { type: "string" },
        experimentDate: { type: "string" },
        assignmentNo: { type: "string" },
        assignmentTopic: { type: "string" },
        projectTitle: { type: "string" },
        semester: { type: "string" },
        submissionDate: { type: "string" },
        level: { type: "string" },
        term: { type: "string" },
        section: { type: "string" },
        studentName: { type: "string" },
        studentId: { type: "string" },
        students: {
          type: "array",
          items: {
            type: "object",
            required: ["name", "id"],
            properties: { name: { type: "string" }, id: { type: "string" } },
          },
        },
        teachers: {
          type: "array",
          items: {
            type: "object",
            required: ["name", "designation"],
            properties: { name: { type: "string" }, designation: { type: "string" } },
          },
        },
        experiments: {
          type: "array",
          items: {
            type: "object",
            properties: {
              no: { type: "string" },
              name: { type: "string" },
              experimentDate: { type: "string" },
              submissionDate: { type: "string" },
              mark: { type: "string" },
            },
          },
        },
      },
    },
  },
];

function send(msg: Record<string, unknown>) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleRequest(req: JsonRpcRequest) {
  const { id, method, params } = req;

  if (method === "notifications/initialized") {
    return;
  }

  if (method === "initialize") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "baust-coverpage-generator", version: "1.0.0" },
      },
    });
    return;
  }

  if (method === "ping") {
    send({ jsonrpc: "2.0", id, result: {} });
    return;
  }

  if (method === "tools/list") {
    send({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } });
    return;
  }

  if (method === "tools/call") {
    const toolName = String(params?.name || "");
    const args = (params?.arguments as Record<string, unknown>) || {};

    try {
      if (toolName === "list_baust_presets") {
        const result = queryPresets(
          typeof args.department === "string" ? args.department : undefined,
          typeof args.search === "string" ? args.search : undefined
        );
        send({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] },
        });
        return;
      }

      if (toolName === "generate_baust_cover_page") {
        const outputDir =
          typeof args.outputDir === "string" && args.outputDir.trim()
            ? path.resolve(args.outputDir)
            : process.cwd();
        const format =
          args.format === "html" || args.format === "both" ? args.format : "docx";
        const saved = await saveCoverPageFiles(
          args as unknown as CoverPageInput,
          outputDir,
          format,
          LOGO_PATH
        );
        send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ success: true, files: saved.files }, null, 2),
              },
            ],
          },
        });
        return;
      }

      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Unknown tool: ${toolName}` },
      });
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
      });
    }
    return;
  }

  if (id !== undefined && id !== null) {
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const parsed = JSON.parse(trimmed) as JsonRpcRequest;
    void handleRequest(parsed);
  } catch (err) {
    process.stderr.write(`Invalid JSON-RPC message: ${String(err)}\n`);
  }
});
