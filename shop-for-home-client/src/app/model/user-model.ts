export interface User {
  id: string;
  userName: string;
  email: string;
  roles: string[]; 
  password?: string;
  role?: string;
}

