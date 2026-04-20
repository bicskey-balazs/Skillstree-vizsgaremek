<?php

namespace App\Http\Controllers;

use App\Models\SubscriptionModel;
use App\Http\Requests\StoreSubscriptionModelRequest;
use App\Http\Requests\UpdateSubscriptionModelRequest;
use Illuminate\Support\Facades\DB;

class SubscriptionModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return SubscriptionModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreSubscriptionModelRequest $request)
    {
        $data = SubscriptionModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("subscriptions")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSubscriptionModelRequest $request, $id)
    {
        DB::table("subscriptions")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("subscriptions")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

}
