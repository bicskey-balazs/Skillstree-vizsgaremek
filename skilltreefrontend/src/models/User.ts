export default interface User {
  id: number;
  profile_picture: string ;
  password: string ;
  email: string ;
  name: string ;
  role: string ;
  created_at: Date ;
  updated_at: Date ;
  isadmin: boolean ;
  coursecreatenumber: number ;
}