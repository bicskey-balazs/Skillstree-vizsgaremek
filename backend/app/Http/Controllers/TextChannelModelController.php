<?php

namespace App\Http\Controllers;

use App\Models\TextChannelModel;
use App\Http\Requests\StoreTextChannelModelRequest;
use App\Http\Requests\UpdateTextChannelModelRequest;
use App\Http\Resources\ExtendedMessageResource;
use App\Models\UserModel;
use Exception;
use Illuminate\Support\Facades\DB;

use function Laravel\Prompts\form;

class TextChannelModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return TextChannelModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTextChannelModelRequest $request)
    {
        $data = TextChannelModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("text_channels")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTextChannelModelRequest $request,$id)
    {
        DB::table("text_channels")->where("id", "=", $id)->update($request->validated());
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

    public function GetMessagesSortedByTime($id, $page){
        $PaginationCounter = 50;
        $Target = TextChannelModel::with(["messages.sender", "messages.attachments"])->where("id", "=", $id)->get();
        $Result = [];
        try{
            $Target->findOrFail($id); // 404 check
        }catch(Exception){
            return response()->json(["message" => "No Such Course"],404);
        }

        $TargetArray = ($Target[0]->messages)->all();

        if ($PaginationCounter >= count($TargetArray)) {
            # List out all elements
            $Result = $TargetArray;
            //return $TargetArray;
        }else if((($page+1) * $PaginationCounter)-1 < count($TargetArray)){
            # List out next $PaginationCounter elements
            for($i = $PaginationCounter * $page; $i < $PaginationCounter * ($page+1);$i++){
                $Result[] = $TargetArray[$i];
            }
        }else{
            # Last page
            for($i = $PaginationCounter * $page; $i < count($TargetArray);$i++){
                $Result[] = $TargetArray[$i];
            }
        }
        return ExtendedMessageResource::collection($Result);
        // $AllUsers = UserModel::all();
        // $SelectedUsers = [];
        // foreach ($Result as $R) {
        //     foreach($AllUsers as $U){
        //         if ($R->sender_id == $U->id && !in_array($U,$SelectedUsers)) {
        //             $SelectedUsers[] = $U;
        //         }
        //     }
        // }
        //return $Users;
        //return response()->json(["messages" => $Result, "users" => $SelectedUsers],200);
        
        
    }
}
