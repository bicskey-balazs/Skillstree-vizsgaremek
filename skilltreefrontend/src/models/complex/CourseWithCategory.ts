import Category from "../Category";
import Course from "../Course";

export default interface CourseWithCategory{
      id: number;
  category_id: number ;
  owner_id: number ;
  course_name: string ;
  created_at: Date ;
  updated_at: Date ;
  primary_color: string ;
  secondary_color: string ;
  description: string ;
  preview_video_url: string ;
  course_logo: string ;
  banner_img: string ;
  max_level: number ;
  design_img: string ;
  side_img: string ;
  price: number ;
  pay_interval: string ;
  membercount: number ;
    category: Category;
}