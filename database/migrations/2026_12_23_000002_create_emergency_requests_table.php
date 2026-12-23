<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('emergency_requests', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code')->unique(); // RGV-2026-XXX
            $table->string('title');
            $table->string('category'); // EVAKUASI|LOGISTIK|PEMULIHAN|SURAT
            $table->string('disaster_type')->nullable();
            $table->string('reporter_name');
            $table->string('reporter_phone');
            $table->string('district');
            $table->string('address');
            $table->string('severity')->default('sedang'); // sedang|tinggi|darurat
            $table->unsignedInteger('affected_people')->default(1);
            $table->json('vulnerable_groups')->nullable();
            $table->foreignId('requested_resource_id')->nullable()->constrained('resources')->nullOnDelete();
            $table->unsignedInteger('requested_qty')->nullable();
            $table->text('description');
            $table->string('urgency_level'); // KRITIS|TINGGI|SEDANG
            $table->unsignedInteger('urgency_score');
            $table->json('urgency_reasons')->nullable();
            $table->unsignedInteger('sla_hours');
            $table->string('status')->default('DIAJUKAN');
            $table->string('assigned_team')->nullable();
            $table->longText('evidence_photo_path')->nullable(); // path atau DataURL
            $table->text('evidence_note')->nullable();
            $table->string('evidence_uploaded_by')->nullable();
            $table->timestamp('evidence_uploaded_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('emergency_requests');
    }
};
