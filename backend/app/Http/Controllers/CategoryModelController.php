<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryModelRequest;
use App\Http\Requests\UpdateCategoryModelRequest;
use App\Models\CategoryModel;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CategoryModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return CategoryModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCategoryModelRequest $request)
    {
        if (auth('sanctum')->user()->isadmin) {
            $data = CategoryModel::create($request->validated());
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
            $Target = DB::table("categories")->where("id", "=", $id)->get();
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
    public function update(UpdateCategoryModelRequest $request, $id)
    {
        if (auth('sanctum')->user()->isadmin) {
            DB::table("categories")->where("id", "=", $id)->update($request->validated());
            $Updated = $this->show($id);
            return $Updated;
        }else{
            return response()->json(["message" => "Forbidden"], 403);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        if (auth('sanctum')->user()->isadmin) {
            $Result = DB::table("categories")->where("id", "=", $id)->delete();
            if ($Result == 0) {
                return response(["message" => "Target for Deletion not found"],404);
            }
            return response()->noContent();
        }else{
            return response()->json(["message" => "Forbidden"], 403);
        }
    }
}
