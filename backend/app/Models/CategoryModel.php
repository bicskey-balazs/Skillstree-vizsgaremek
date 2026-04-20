<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CategoryModel extends Model
{
    /** @use HasFactory<\Database\Factories\CategoryModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "categories";
}
