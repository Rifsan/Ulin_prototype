<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('emergency_requests', function (Blueprint $table) {
            $table->string('unit_name')->nullable()->after('district');
            $table->string('lead_agency')->nullable()->after('unit_name');
            $table->json('supporting_agencies')->nullable()->after('lead_agency');
            $table->timestamp('due_at')->nullable()->after('sla_hours');
        });
    }

    public function down(): void
    {
        Schema::table('emergency_requests', function (Blueprint $table) {
            $table->dropColumn(['unit_name', 'lead_agency', 'supporting_agencies', 'due_at']);
        });
    }
};
