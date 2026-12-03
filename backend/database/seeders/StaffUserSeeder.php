<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class StaffUserSeeder extends Seeder
{
    public function run(): void
    {
        // Create Admin account
        $admin = User::firstOrCreate(
            ['email' => 'admin@ecommerce.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('Admin@123'),
            ]
        );

        $admin->syncRoles(['Admin']);


        // Create Manager account
        $manager = User::firstOrCreate(
            ['email' => 'manager@ecommerce.com'],
            [
                'name' => 'Manager',
                'password' => Hash::make('Manager@123'),
            ]
        );

        $manager->syncRoles(['Manager']);


        // Create Sales Admin account
        $salesAdmin = User::firstOrCreate(
            ['email' => 'sales@ecommerce.com'],
            [
                'name' => 'Sales Admin',
                'password' => Hash::make('Sales@123'),
            ]
        );

        $salesAdmin->syncRoles(['Sales Admin']);

        $this->command->info(
            'Three staff accounts created successfully!'
        );
    }
}

