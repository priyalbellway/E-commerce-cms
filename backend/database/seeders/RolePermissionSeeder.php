<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Clear permission cache
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Define CMS permissions
        $permissions = [

            // Dashboard
            'view-dashboard',
            'view-reports',

            // Products
            'view-products',
            'create-products',
            'edit-products',
            'delete-products',

            // Categories
            'view-categories',
            'create-categories',
            'edit-categories',
            'delete-categories',

            // Brands and Collections
            'manage-brands',
            'manage-collections',

            // Orders
            'view-orders',
            'manage-orders',
            'cancel-orders',
            'manage-returns',

            // Customers
            'view-customers',
            'manage-customers',

            // Inventory
            'view-inventory',
            'manage-inventory',

            // CMS
            'manage-banners',
            'manage-pages',
            'manage-coupons',

            // Reviews and Newsletter
            'manage-reviews',
            'manage-newsletter',

            // Settings
            'manage-settings',
            'manage-roles',
            'manage-permissions',
        ];

        // Create permissions
        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        // Fetch all permissions
        $allPermissions = Permission::where(
            'guard_name',
            'web'
        )->get();

        // Create only the three new staff roles
        $admin = Role::firstOrCreate([
            'name' => 'Admin',
            'guard_name' => 'web',
        ]);

        $manager = Role::firstOrCreate([
            'name' => 'Manager',
            'guard_name' => 'web',
        ]);

        $salesAdmin = Role::firstOrCreate([
            'name' => 'Sales Admin',
            'guard_name' => 'web',
        ]);

        // ADMIN: Full access
        $admin->syncPermissions($allPermissions);

        // MANAGER: Daily store operations
        $manager->syncPermissions([
            'view-dashboard',
            'view-reports',

            'view-products',
            'create-products',
            'edit-products',
            'delete-products',

            'view-categories',
            'create-categories',
            'edit-categories',
            'delete-categories',

            'manage-brands',
            'manage-collections',

            'view-inventory',
            'manage-inventory',

            'manage-banners',
            'manage-pages',
            'manage-coupons',

            'manage-reviews',
            'manage-newsletter',
        ]);

        // SALES ADMIN: Sales and customer operations
        $salesAdmin->syncPermissions([
            'view-dashboard',
            'view-reports',

            'view-products',
            'view-inventory',

            'view-orders',
            'manage-orders',
            'cancel-orders',
            'manage-returns',

            'view-customers',
            'manage-customers',
        ]);

        // Clear permission cache again
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $this->command->info(
            'Three staff roles and permissions created successfully!'
        );
    }
}

