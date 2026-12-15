'use strict';

/**
 * Applies MultiStream's synchronous RTMP publish authorization hook to
 * node-media-server 4.4.6. This is intentionally version- and anchor-checked:
 * if upstream package internals change, the installer stops instead of
 * silently applying an unsafe patch.
 */
const fs = require('fs');
const path = require('path');

const serverRoot = path.resolve(__dirname, '..');
const packageJsonPath = path.join(serverRoot, 'package.json');
const broadcastServerPath = path.join(
  serverRoot,
  'node_modules',
  'node-media-server',
  'src',
  'server',
  'broadcast_server.js'
);

function fail(message) {
  console.error(`[MultiStream RTMP Patch] ERROR: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(packageJsonPath)) {
  fail(`Backend package.json not found: ${packageJsonPath}`);
}
if (!fs.existsSync(broadcastServerPath)) {
  fail(`Node Media Server file not found: ${broadcastServerPath}. Run npm install in the server directory first.`);
}

const nmsPackagePath = path.join(serverRoot, 'node_modules', 'node-media-server', 'package.json');
if (!fs.existsSync(nmsPackagePath)) {
  fail(`Node Media Server package metadata not found: ${nmsPackagePath}`);
}
const nmsPackage = JSON.parse(fs.readFileSync(nmsPackagePath, 'utf8'));
if (nmsPackage.version !== '4.4.6') {
  fail(`Expected node-media-server 4.4.6, found ${nmsPackage.version || 'unknown'}. Review the patch before using another version.`);
}

let source = fs.readFileSync(broadcastServerPath, 'utf8');
const authorizeMarker = 'Context.multistreamAuthorizePublish.call(this, session)';
const rejectedMarker = 'Context.multistreamPublishRejected(session, publishError)';

const authBlock = [
  '    if (Context.config.auth?.publish) {',
  '      if (!this.verifyAuth(Context.config.auth?.secret, session)) {',
  '        return `publish stream ${session.streamPath} authentication verification failed`;',
  '      }',
  '    }',
  '',
  '    if (this._publishGraceTimer !== null) {'
].join('\n');

const authBlockWithMultiStreamGate = [
  '    if (Context.config.auth?.publish) {',
  '      if (!this.verifyAuth(Context.config.auth?.secret, session)) {',
  '        return `publish stream ${session.streamPath} authentication verification failed`;',
  '      }',
  '    }',
  '',
  '    // MultiStream synchronous authorization must run before publisher state changes.',
  '    // EventEmitter prePublish listeners cannot reject a publish synchronously.',
  '    if (typeof Context.multistreamAuthorizePublish === "function") {',
  '      const authorizationError = Context.multistreamAuthorizePublish.call(this, session);',
  '      if (authorizationError) {',
  '        return authorizationError;',
  '      }',
  '    }',
  '',
  '    if (this._publishGraceTimer !== null) {'
].join('\n');

const duplicatePublisherBlock = [
  '    if (this.publisher == null) {',
  '      this.publisher = session;',
  '    } else {',
  '      return `streamPath=${session.streamPath} already has a publisher`;',
  '    }'
].join('\n');

const duplicatePublisherBlockWithCallback = [
  '    if (this.publisher == null) {',
  '      this.publisher = session;',
  '    } else {',
  '      const publishError = `streamPath=${session.streamPath} already has a publisher`;',
  '      if (typeof Context.multistreamPublishRejected === "function") {',
  '        Context.multistreamPublishRejected(session, publishError);',
  '      }',
  '      return publishError;',
  '    }'
].join('\n');

const hasAuthorize = source.includes(authorizeMarker);
const hasRejected = source.includes(rejectedMarker);
if (hasAuthorize && hasRejected) {
  console.log('[MultiStream RTMP Patch] Node Media Server hooks are already installed.');
} else {
  if (hasAuthorize !== hasRejected) {
    fail('Only one of the two MultiStream hooks is present. Restore the package file from backup and inspect it before retrying.');
  }
  if (!source.includes(authBlock)) {
    fail('Could not find the expected Node Media Server 4.4.6 publish-authentication block. No changes were made.');
  }
  if (!source.includes(duplicatePublisherBlock)) {
    fail('Could not find the expected duplicate-publisher block. No changes were made.');
  }

  source = source.replace(authBlock, authBlockWithMultiStreamGate);
  source = source.replace(duplicatePublisherBlock, duplicatePublisherBlockWithCallback);

  if (!source.includes(authorizeMarker) || !source.includes(rejectedMarker)) {
    fail('Patch verification failed after modification. Restore the backup and inspect the file.');
  }

  fs.writeFileSync(broadcastServerPath, source, 'utf8');
  console.log('[MultiStream RTMP Patch] Node Media Server 4.4.6 patched successfully.');
}

// Persist the installer as a backend postinstall hook so future dependency
// installations reapply the patch. No additional npm package is required.
const backendPackage = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
backendPackage.scripts = backendPackage.scripts || {};
const postinstallCommand = 'node scripts/apply-node-media-server-patch.js';
if (backendPackage.scripts.postinstall !== postinstallCommand) {
  if (backendPackage.scripts.postinstall && !backendPackage.scripts.postinstall.includes(postinstallCommand)) {
    fail(`An existing postinstall script is present (${backendPackage.scripts.postinstall}). Merge it manually; package.json was not changed.`);
  }
  backendPackage.scripts.postinstall = postinstallCommand;
  fs.writeFileSync(packageJsonPath, `${JSON.stringify(backendPackage, null, 2)}\n`, 'utf8');
  console.log('[MultiStream RTMP Patch] Backend postinstall hook added to server/package.json.');
} else {
  console.log('[MultiStream RTMP Patch] Backend postinstall hook is already configured.');
}

console.log('[MultiStream RTMP Patch] Completed.');
