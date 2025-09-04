export interface User {
  id: string;
  userName: string;
  email: string;
  roles: string[];
  // Optional properties for the form
  password?: string;
  role?: string; 
}
