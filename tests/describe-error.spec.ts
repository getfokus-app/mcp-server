import { describe, expect, it } from 'vitest';

import { ApiError } from '../src/api/http.js';
import { describeError } from '../src/tools/shared.js';

/**
 * 403s say why when the API does. Until 0.3.3 every 403 was blamed on the workspace, which sent
 * people (and their assistants) looking in the wrong place on 2026-12-18, when the hosted server's
 * own calls were refused without a reason.
 */
describe('describeError on a 403', () => {
  it('points at the workspace when the API says the user is not a member of it', () => {
    const error = new ApiError(403, 'You are not a member of this workspace', {
      statusCode: 403,
      message: 'You are not a member of this workspace',
      code: 'NOT_WORKSPACE_MEMBER',
    });
    expect(describeError(error)).toBe(
      'Permission denied: You are not a member of this workspace. Check list_workspaces / set_active_workspace.',
    );
  });

  it('says the item may be in another workspace when access to it was refused', () => {
    const error = new ApiError(403, 'Forbidden resource', {
      statusCode: 403,
      message: 'Forbidden resource',
    });
    expect(describeError(error)).toBe(
      'Permission denied: Forbidden resource. The item may belong to another workspace — check list_workspaces / set_active_workspace.',
    );
  });

  it('passes on any other reason the API gives, without guessing', () => {
    const error = new ApiError(403, 'Client Id is missing or invalid', {
      message: 'Client Id is missing or invalid',
    });
    expect(describeError(error)).toBe('Permission denied: Client Id is missing or invalid.');
  });

  it('does not blame the workspace when the API gave no reason', () => {
    const error = new ApiError(403, 'HTTP 403 Forbidden', { statusCode: 403, error: 'Forbidden' });
    const text = describeError(error);
    expect(text).toBe(
      'The Fokus API refused the request (HTTP 403) without saying why. This is not about your workspace or the item; try again in a few minutes, and if it keeps happening the problem is on the Fokus side.',
    );
    expect(text).not.toContain('list_workspaces');
  });
});
