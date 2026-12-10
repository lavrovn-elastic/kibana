/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import type { KibanaRequest, Logger } from '@kbn/core/server';
import type { NightshiftSource } from '@kbn/nightshift-shared';
import type { AuditedSandboxSession } from '../../sandbox_audit';
import type { AgentConnector, ActionsClient } from './agent_connectors';
import { listAgentConnectors } from './agent_connectors';
import type { SandboxCallContext } from './tool_utils';
import { CONNECTOR_DOCS, CONNECTOR_DOCS_ROOT, CONNECTOR_MANIFEST_PATH } from './connector_docs';
import {
  CONNECTOR_MANIFEST_GUIDES,
  CONNECTOR_MANIFEST_INTRO,
  NIGHTSHIFT_SOURCES_INTRO,
} from './agent_guidance';

export type ManifestSource = Pick<NightshiftSource, 'title' | 'description' | 'esql' | 'tags'>;

export type ListManifestSources = (request: KibanaRequest) => Promise<readonly ManifestSource[]>;

const renderConnectorSection = (connector: AgentConnector): string =>
  `## ${connector.name} (connector-id: ${connector.id}, type: ${connector.actionTypeId})`;

const toSingleLine = (value: string): string => value.replace(/\s+/g, ' ').trim();

const toCodeSpan = (value: string): string => {
  const longestRun = Math.max(0, ...(value.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longestRun + 1);
  return longestRun > 0 ? `${fence} ${value} ${fence}` : `${fence}${value}${fence}`;
};

const renderSource = ({ title, description, esql, tags }: ManifestSource): string => {
  const details = [
    tags.length > 0 ? `tags: ${tags.join(', ')}` : undefined,
    description ? toSingleLine(description) : undefined,
  ].filter((detail): detail is string => detail !== undefined);
  return `- **${toSingleLine(title)}**: ${toCodeSpan(toSingleLine(esql))}${
    details.length > 0 ? ` (${details.join('. ')})` : ''
  }`;
};

const renderSourcesSection = async ({
  listSources,
  request,
  logger,
}: {
  listSources: ListManifestSources | undefined;
  request: KibanaRequest;
  logger: Logger;
}): Promise<string[]> => {
  if (!listSources) return [];
  let sources: readonly ManifestSource[];
  try {
    sources = await listSources(request);
  } catch (error) {
    logger.warn(`Could not list Nightshift sources for the sandbox: ${(error as Error).message}`);
    return [];
  }
  if (sources.length === 0) return [];
  return ['', '---', '', ...NIGHTSHIFT_SOURCES_INTRO, '', ...sources.map(renderSource)];
};

export const writeConnectorManifest = async ({
  session,
  callContext,
  getActionsClient,
  listSources,
  logger,
}: {
  session: AuditedSandboxSession;
  callContext: SandboxCallContext;
  getActionsClient: ((req: KibanaRequest) => Promise<ActionsClient>) | undefined;
  listSources?: ListManifestSources;
  logger: Logger;
}): Promise<void> => {
  const connectors = await listAgentConnectors(callContext, getActionsClient);

  const sections: string[] = [...CONNECTOR_MANIFEST_INTRO];

  if (connectors.length === 0) {
    sections.push('', '---', '', '*(No connectors are assigned to this agent.)*');
  } else {
    for (const connector of connectors) {
      sections.push('', '---', '', renderConnectorSection(connector));
    }
  }

  sections.push(
    ...(await renderSourcesSection({ listSources, request: callContext.request, logger }))
  );
  sections.push(...CONNECTOR_MANIFEST_GUIDES);

  const content = sections.join('\n') + '\n';

  logger.debug(`Writing connector manifest (${connectors.length} connector(s))`);

  const files = [
    { path: CONNECTOR_MANIFEST_PATH, content: Buffer.from(content, 'utf8') },
    ...CONNECTOR_DOCS.map(({ path, content: doc }) => ({
      path,
      content: Buffer.from(doc, 'utf8'),
    })),
  ];
  await session.mkdirs([CONNECTOR_DOCS_ROOT]);
  const results = await session.writeFiles(files);
  // A failed overwrite can leave a stale file that the workspace cache would take as ready.
  const failedPaths = files.filter((_, index) => !results[index]?.success).map(({ path }) => path);
  if (failedPaths.length > 0) {
    throw new Error(`Failed to write sandbox connector guidance: ${failedPaths.join(', ')}`);
  }
};
