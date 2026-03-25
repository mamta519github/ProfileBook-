export interface Group {
  groupId: number;
  groupName: string;
  memberCount: number;
  members: GroupMember[];
}

export interface GroupMember {
  userId: number;
  username: string;
  profileImage?: string;
}