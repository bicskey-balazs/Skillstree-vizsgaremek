<?php

namespace App\Http\Controllers;

use App\Models\UserModel;
use App\Http\Requests\StoreUserModelRequest;
use App\Http\Requests\UpdateUserModelRequest;
use App\Models\UserCourseProfileModel;
use Illuminate\Foundation\Auth\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;

class UserModelController extends Controller
{
    

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //auth('api')->user()->isadmin
        if (auth('sanctum')->user()->isadmin) {
           return UserModel::all();
        }else{
            return response()->json(["message" => "Forbidden"], 403);
        }
        
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserModelRequest $request)
    {
        if (auth('sanctum')->user()->isadmin) {
            $request->password = hash::make($request->password);
            $data = UserModel::create($request->validated());
            return $data;
        }else{
            return response()->json(["message" => "Forbidden"], 403);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        if (auth('sanctum')->user()->isadmin) {
            $Target = DB::table("users")->where("id", "=", $id)->get();
            if ($Target->isEmpty()) {
                return response(["message" => "Target not found"],404);
            }
            return $Target;
        }else{
            return response()->json(["message" => "Forbidden"], 403);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserModelRequest $request, $id)
    {
        //hash::make($request->password);
        $NewRequest = $request->validated();
        $NewRequest["password"] = hash::make($request->password);
        DB::table("users")->where("id", "=", $id)->update($NewRequest);
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("users")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

    public function UploadPfp(Request $request, User $user)
    {
        // 1. Ensure the user making the request is the one updating the avatar
        // (Optional but recommended for security)
        if ($request->user()->id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // 2. Validate the incoming file
        $request->validate([
            'pfp' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048', // Max 2MB
        ]);

        if ($request->hasFile('pfp')) {
            // 3. Delete the old avatar from storage if they already have one
            if ($user->profile_picture) {
                Storage::disk('s3')->delete($user->profile_picture);
            }

            // 4. Store the new file in the 'public/avatars' directory
            $path = $request->file('pfp')->store('pfps', 's3');

            // 5. Update the user record in PostgreSQL
            $user->profile_picture = $path;
            $user->save();

            // 6. Return the full URL so React can render it immediately
            return response()->json([
                'message' => 'Profile picture updated successfully',
                'pfp_url' => Storage::disk('s3')->url($path)
            ], 200);
        }

        return response()->json(['message' => 'No file provided'], 400);
    }

    public function updateProfilePicture(Request $request)
    {
        // 1. Validate the incoming file (matches our frontend rules)
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $user = $request->user();

        if ($request->hasFile('profile_picture')) {
            // 2. Delete the old picture from S3 if it exists (optional but good practice)
            if ($user->profile_picture && !str_starts_with($user->profile_picture, 'http')) {
                Storage::disk('s3')->delete($user->profile_picture);
            }

            // 3. Store the new file in S3 (in a 'profiles' folder)
            $path = $request->file('profile_picture')->store('profiles', 's3');

            // 4. Update the user's record in the database
            $user->profile_picture = $path;
            $user->save();

            return response()->json([
                'message' => 'Profile picture updated successfully!',
                'new_image_path' => $path
            ], 200);
        }

        return response()->json(['message' => 'No image provided'], 400);
    }

    public function UserCourses($id){
        $Users = UserModel::with("courses")->get();
        $SelectedUsers = [];
        foreach($Users as $U){
            if ($U->id == $id) {
                return $U;
            }
        }
        return response()->json(["message" => "No such user"], 404);
    }

    // old version
    // public function GetCoursesJoinedByUser($id){
    //     $AllUCP = UserCourseProfileModel::all();
    //     $TargetUCPs = [];
    //     foreach($AllUCP as $UCP){
    //         if ($UCP->user_id == $id) {
    //             $TargetUCPs[] = $UCP;
    //         }
    //     }

    //     $CoursesJoinedByUser = [];
    //     foreach($TargetUCPs as $TUCP){
    //         $CoursesJoinedByUser[] = DB::table("courses")->where("id", "=", $TUCP->course_id)->get()[0];
    //     }
    //     return $CoursesJoinedByUser;
    // }

    public function GetCoursesJoinedByUser($id){
        $AllUCP = UserCourseProfileModel::all();
        $TargetUCPs = [];
        foreach($AllUCP as $UCP){
            if ($UCP->user_id == $id) {
                $TargetUCPs[] = $UCP;
            }
        }

        $CoursesJoinedByUser = [];
        foreach($TargetUCPs as $TUCP){
            $CoursesJoinedByUser[] = DB::table("courses")->where("id", "=", $TUCP->course_id)->get()[0];
        }
        return $CoursesJoinedByUser;
    }
}
