import type TextChannel from "@/src/models/TextChannel";
import DiscordChatSection from "./DiscordChatSection";
import type User from "@/src/models/User";

export interface CourseTableRow {
	id: number;
	category_id: number;
	owner_id: number;
	course_name: string;
	created_at: string;
	updated_at: string;
	primary_color: string;
	secondary_color: string;
	description: string;
	preview_video_url: string;
	course_logo: string;
	banner_img: string;
	max_level: number;
	design_img: string;
	side_img: string;
	price: number;
	pay_interval: string;
	membercount: number;
}



export interface LessonItem {
	id: string;
	title: string;
	summary: string;
	durationMin: number;
	type: "video" | "article" | "exercise";
	locked: boolean;
}

export interface SubCourseLessonData {
	title: string;
	description: string;
	lessons: LessonItem[];
}

interface CourseProps {
	course: CourseTableRow;
	fullscreenChat?: boolean;
	channels?: TextChannel[];
	
	members: User[];

}
const S3_BASE = process.env.NEXT_PUBLIC_S3_BASE ?? "https://vizsgaremek-pfp.s3.amazonaws.com";
export default function CoursePanel({
	course,
	fullscreenChat = false,
	channels = [],
	
	members = [],
}: CourseProps) {
	// const showBannerImage = course.banner_img.trim().length > 0;
	// const showCourseLogo = course.course_logo.trim().length > 0;
	const formatColor = (color: string) => {
        if (!color) return "#000000";
        return color.startsWith("#") ? color : `#${color}`;
    };
	const getImageUrl = (path: string | null | undefined) => {
        if (!path) return "";
        if (path.startsWith("http")) return path;
        
        // Change this to match wherever your Laravel server serves images!
        // Usually, Laravel public storage looks like this:
        return `${S3_BASE}/${path}`; 
    };
	const bannerUrl = getImageUrl(course.banner_img);
    const logoUrl = getImageUrl(course.course_logo);
	const designImgUrl = getImageUrl(course.design_img);
    const showBannerImage = bannerUrl.length > 0;
    const showCourseLogo = logoUrl.length > 0;

    const safePrimary = formatColor(course.primary_color);
    const safeSecondary = formatColor(course.secondary_color);

	return (
		<section className={fullscreenChat ? "" : "px-4 pb-12 pt-6 sm:px-6 lg:px-8"}>
            {fullscreenChat ? null : (
            <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/50">
                <div
                    className="relative h-44 border-b border-slate-700/60 sm:h-56"
                    style={{
                        // Now using our safely formatted colors!
                        background: `linear-gradient(120deg, ${safePrimary}, ${safeSecondary})`,
                    }}
                >
                    {showBannerImage ? (
                        <div
                            className="absolute inset-0 bg-cover bg-center opacity-35"
                            // Now using the full Laravel URL
                            style={{ backgroundImage: `url(${bannerUrl})` }}
                        />
                    ) : null}
                    <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            {showCourseLogo ? (
								// eslint-disable-next-line @next/next/no-img-element
                                <img
                                    // Now using the full Laravel URL
                                    src={logoUrl}
                                    alt={`${course.course_name} logo`}
                                    className="h-14 w-14 rounded-xl border border-white/30 object-cover sm:h-16 sm:w-16"
                                />
                            ) : (
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/30 bg-black/25 text-xl font-bold text-white sm:h-16 sm:w-16">
                                    {course.course_name.slice(0, 1).toUpperCase()}
                                </div>
                            )}
                            <div>
                                <p className="text-xs uppercase tracking-[0.2em] text-white/80">Course</p>
                                <h2 className="text-2xl font-bold text-white sm:text-3xl">{course.course_name}</h2>
                            </div>
                        </div>
                    </div>
                </div>

				<div className="grid gap-3 border-b border-slate-700/60 bg-slate-900/75 p-4 text-sm text-slate-200 sm:grid-cols-2 lg:grid-cols-4">
					<div className="rounded-lg border border-slate-700/70 bg-slate-800/70 p-3">
						<p className="text-xs uppercase tracking-[0.14em] text-slate-400">Price</p>
						<p className="mt-1 font-semibold text-white">${course.price.toFixed(2)} / {course.pay_interval}</p>
					</div>
					<div className="rounded-lg border border-slate-700/70 bg-slate-800/70 p-3">
						<p className="text-xs uppercase tracking-[0.14em] text-slate-400">Members</p>
						<p className="mt-1 font-semibold text-white">{course.membercount.toLocaleString()}</p>
					</div>
					<div className="rounded-lg border border-slate-700/70 bg-slate-800/70 p-3">
						<p className="text-xs uppercase tracking-[0.14em] text-slate-400">Max level</p>
						<p className="mt-1 font-semibold text-white">{course.max_level}</p>
					</div>
					<div className="rounded-lg border border-slate-700/70 bg-slate-800/70 p-3">
						<p className="text-xs uppercase tracking-[0.14em] text-slate-400">Owner / Category</p>
						<p className="mt-1 font-semibold text-white">{course.owner_id} / {course.category_id}</p>
					</div>
				</div>

				<div className="px-4 pb-4 pt-3 text-sm text-slate-300 sm:px-6">
					<p>{course.description}</p>
				</div>
			</div>
			)}

			<DiscordChatSection
				courseId={course.id}
				courseName={course.course_name}
				memberCount={course.membercount}
				primaryColor={course.primary_color}
				secondaryColor={course.secondary_color}
				bannerImageUrl={bannerUrl}
				courseLogoUrl={logoUrl}
				designImageUrl={designImgUrl}
				fullScreen={fullscreenChat}
				channels={channels}
				
				members={members}
			/>
		</section>
	);
}
