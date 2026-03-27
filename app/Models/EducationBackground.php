<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EducationBackground extends Model
{
    protected $guarded = [];

    public function degreeLevel(): BelongsTo {
        return $this->belongsTo(DegreeLevel::class, 'degree_level_id');
    }

    public function subjectArea(): BelongsTo {
        return $this->belongsTo(SubjectArea::class, 'subject_area_id');
    }

    public function subject(): BelongsTo {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function scoreType(): BelongsTo {
        return $this->belongsTo(ScoreType::class, 'score_type_id');
    }
}
