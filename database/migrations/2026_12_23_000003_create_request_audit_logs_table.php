<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('request_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('emergency_request_id')->constrained('emergency_requests')->cascadeOnDelete();
            $table->string('actor_name');
            $table->string('actor_role');
            $table->string('action');
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->text('note')->nullable();
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('request_audit_logs');
    }
};
