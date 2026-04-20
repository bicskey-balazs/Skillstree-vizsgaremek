<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginUserRequest;
use App\Http\Requests\RegisterUserRequest;
use App\Mail\Introduction;
use App\Models\User;
use App\Models\UserModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    function register(RegisterUserRequest $request) {   
        // 1. Grab the validated data as an array
        $validatedData = $request->validated();

        // 2. Handle the avatar upload
        if ($request->hasFile('profile_picture')) {
            // Uploads to S3 'avatars' folder and returns the path (e.g., 'avatars/xyz.jpg')
            $path = $request->file('profile_picture')->store('profile_pictures', 's3');
            
            // Add the S3 path to our data array before saving to the DB
            // (Make sure 'profile_picture' matches your exact database column name)
            $validatedData['profile_picture'] = $path; 
        } else {
            // Fallback if they didn't upload a picture
            $validatedData['profile_picture'] = 'default.png';
        }

        // 3. Create the user with the updated data
        $user = UserModel::create($validatedData);
        
        // 4. Generate the token and return the response exactly as you had it
        $token = $user->createToken('access_token')->plainTextToken;
        //Mail::to("skillstreetest@sharklasers.com")->send(new Introduction());
        return response()->json(['user' => $user, 'token' => $token]);
    }

    function login(LoginUserRequest $request) {
        if (!Auth::attempt($request->validated()))
        {
            return response()->json(["message" => "Credentials do not match."], 401);
        }

        $user = UserModel::where('email', $request->email)->first();
        // $user = Auth::user();
        $token = $user->createToken('access_token')->plainTextToken;
        return response()->json(['user' => $user, 'token' => $token]);
    }

    function logout() {
        Auth::user()->tokens()->delete();
        // Auth::user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Successfully logged out and token has been deleted.']);
    }
}
