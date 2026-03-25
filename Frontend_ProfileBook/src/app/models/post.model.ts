export interface Post {
  postId: number;
  userId: number;
  content: string;
  postImage?: string;
  status: string;
  author: string;
  authorImage?: string;
  likeCount: number;
  commentCount: number;
  comments: Comment[];
}

export interface Comment {
  commentId: number;
  commentText: string;
  createdAt: string;
  userId: number;
  author: string;
}