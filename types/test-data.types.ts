export interface UserCredentials {
  email: string;
  password: string;
}

export interface WorkspaceMember {
  displayName: string;
  email: string;
  role: 'admin' | 'member' | 'viewer' | 'guest';
}

export interface ProjectData {
  name: string;
  identifier: string;
  description?: string;
  network: 'public' | 'private';
}

export interface IssueData {
  title: string;
  description?: string;
  priority: 'none' | 'urgent' | 'high' | 'medium' | 'low';
  state?: string;
}
