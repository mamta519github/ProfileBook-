export interface Report {
  reportId: number;
  reportedUserId: number;
  reportedUsername: string;
  reportingUserId: number;
  reportingUsername: string;
  reason: string;
  timeStamp: string;
  status: string;
}