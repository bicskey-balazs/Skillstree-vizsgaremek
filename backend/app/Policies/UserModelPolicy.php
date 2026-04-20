<?php

namespace App\Policies;

use App\Models\User;
use App\Models\UserModel;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Facades\Auth;

class UserModelPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        if ($user->isadmin) {
            return true;
        }
        else{
            return false;
        }
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, UserModel $userModel): bool
    {
        return true;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return false;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, UserModel $userModel): bool
    {
        return true;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, UserModel $userModel): bool
    {
        if ($user->isadmin) {
            return true;
        }
        else{
            return false;
        }
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, UserModel $userModel): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, UserModel $userModel): bool
    {
        if ($user->isadmin) {
            return true;
        }
        else{
            return false;
        }
    }
}
