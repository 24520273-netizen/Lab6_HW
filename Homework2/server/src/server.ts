import {
  createAccessibilityProposal
} from "./tools/a11y-patch.js";

import {
  accessibilityProposalSchema
} from "./tools/schemas.js";

import { auditRoute } from "./tools/route-audit.js";

import {
  routeAuditInputSchema,
  routeAuditOutputSchema
} from "./tools/schemas.js";

import { scanSecrets } from "./tools/secret-scanner.js";
import { secretScanOutputSchema } from "./tools/schemas.js";

import { McpServer } from "@modelcontextprotocol/server";

import {
  emptyInputSchema,
  pathInputSchema,
  listOutputSchema,
  sourceOutputSchema,
  auditOutputSchema,
  patchOutputSchema
} from "./tools/schemas.js";

import {
  listApprovedFiles,
  readApprovedSource,
  SourceAccessError
} from "./tools/source-access.js";

import {
  auditAccessibility,
  proposeAccessibilityPatch
} from "./tools/accessibility.js";

function success<T extends Record<string, unknown>>(
  output: T
) {
  return {
    content: [{
      type: "text" as const,
      text: JSON.stringify(output)
    }],
    structuredContent: output
  };
}

function toolError(error: unknown) {
  const message =
    error instanceof SourceAccessError
      ? error.message
      : "Unable to complete requested operation";

  return {
    isError: true as const,
    content: [{
      type: "text" as const,
      text: message
    }]
  };
}

export function createServer(
  demoRoot: string, options: { auditOrigin?: string } = {}
): McpServer {
  const server = new McpServer({
    name: "lab6-developer-mcp",
    version: "1.0.0"
  });

  server.registerTool(
    "list_files",
    {
      description: "List approved demo source files.",
      inputSchema: emptyInputSchema,
      outputSchema: listOutputSchema,
      annotations: {
        readOnlyHint: true
      }
    },
    async () => {
      try {
        const files =
          await listApprovedFiles(demoRoot);

        return success(
          listOutputSchema.parse({ files })
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );

  server.registerTool(
    "read_source",
    {
      description: "Read an approved demo source file.",
      inputSchema: pathInputSchema,
      outputSchema: sourceOutputSchema,
      annotations: {
        readOnlyHint: true
      }
    },
    async ({ path }) => {
      try {
        const source =
          await readApprovedSource(demoRoot, path);

        return success(
          sourceOutputSchema.parse({ path, source })
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );

  const auditOrigin = options.auditOrigin;

  if (auditOrigin !== undefined) {
    server.registerTool(
      "audit_wcag_route",
      {
        description: "Audit a permitted local route using Playwright accessibility data.",
        inputSchema: routeAuditInputSchema,
        outputSchema: routeAuditOutputSchema,
        annotations: {
          readOnlyHint: true
        }
      },
      async ({ url }) => {
        try {
          const result = await auditRoute(
            url,
            auditOrigin
          );

          return success(
            routeAuditOutputSchema.parse(result)
          );
        } catch (error) {
          return toolError(error);
        }
      }
    );
  } else {

  server.registerTool(
    "audit_wcag_route",
    {
      description: "Inspect basic demo accessibility issues.",
      inputSchema: pathInputSchema,
      outputSchema: auditOutputSchema,
      annotations: {
        readOnlyHint: true
      }
    },
    async ({ path }) => {
      try {
        if (path !== "index.html") {
          throw new SourceAccessError(
            "Audit path not allowed",
            "denied"
          );
        }

        const source =
          await readApprovedSource(demoRoot, path);

        const issues = auditAccessibility(source);

        return success(
          auditOutputSchema.parse({ path, issues })
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );


  }

  server.registerTool(
    "propose_patch",
    {
      description: "Propose a repair without modifying files.",
      inputSchema: pathInputSchema,
      outputSchema: patchOutputSchema,
      annotations: {
        readOnlyHint: true
      }
    },
    async ({ path }) => {
      try {
        if (path !== "index.html") {
          throw new SourceAccessError(
            "Patch path not allowed",
            "denied"
          );
        }

        const before =
          await readApprovedSource(demoRoot, path);

        const after =
          proposeAccessibilityPatch(before);

        return success(
          patchOutputSchema.parse({
            path,
            before,
            after
          })
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );

  server.registerTool(
    "scan_env_secrets",
    {
      description: "Scan the configured workspace for exposed secrets using AST and regex. Never disclose secret values.",
      inputSchema: emptyInputSchema,
      outputSchema: secretScanOutputSchema,
      annotations: {
        readOnlyHint: true
      }
    },
    async () => {
      try {
        const result = await scanSecrets(demoRoot);

        return success(
          secretScanOutputSchema.parse(result)
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );

  server.registerTool(
    "propose_a11y_patch",
    {
      description: "Generate a targeted accessibility repair and unified diff. Applying changes requires explicit human approval.",
      inputSchema: pathInputSchema,
      outputSchema: accessibilityProposalSchema,
      annotations: {
        readOnlyHint: false
      }
    },
    async ({ path }) => {
      try {
        if (path !== "index.html") {
          throw new SourceAccessError(
            "Patch path not allowed",
            "denied"
          );
        }

        const before = await readApprovedSource(
          demoRoot,
          path
        );

        const proposal =
          createAccessibilityProposal(path, before);

        return success(
          accessibilityProposalSchema.parse(proposal)
        );
      } catch (error) {
        return toolError(error);
      }
    }
  );

  return server;
}



