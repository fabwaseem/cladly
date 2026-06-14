export const PROFILE_ADMIN_DISABLED_MESSAGE =
  "This page was disabled by Cladly and cannot be published. Contact support if you believe this is a mistake.";

export class ProfileAdminDisabledError extends Error {
  readonly code = "page_admin_disabled" as const;

  constructor(message = PROFILE_ADMIN_DISABLED_MESSAGE) {
    super(message);
    this.name = "ProfileAdminDisabledError";
  }
}

export function assertProfileCanPublish(profile: { adminDisabled: boolean }) {
  if (profile.adminDisabled) {
    throw new ProfileAdminDisabledError();
  }
}

export function profileAdminDisabledResponse() {
  return {
    code: "page_admin_disabled" as const,
    error: PROFILE_ADMIN_DISABLED_MESSAGE,
  };
}
