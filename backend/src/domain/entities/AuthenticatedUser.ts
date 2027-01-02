export interface AuthenticatedUser {
  readonly userId: string;
  readonly displayName: string;
  readonly roles: readonly string[];
}
