<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class DegreeLevel extends Model
{
    protected $guarded = [];

    /**
     * Accessor untuk mendapatkan class warna berdasarkan nama degree sesuai Figma.
     * Frontend: {edu.degree_level.color_style}
     */
    protected function colorStyle(): Attribute
    {
        return Attribute::make(
            get: fn () => match (strtolower($this->name)) {
                 
                'school' =>
                    'bg-[var(--crm-grey-backdrop)] 
                    text-[var(--crm-grey-h4)] 
                    border-[var(--crm-stroke-light)]',

                'high school' =>
                    'bg-[var(--crm-danger-25)] 
                    text-[var(--crm-danger-500)] 
                    border-[var(--crm-danger-100)]',

                'certificate' =>
                    'bg-[var(--crm-warning-25)] 
                    text-[var(--crm-warning-500)] 
                    border-[var(--crm-warning-100)]',

                'diploma' =>
                    'bg-[var(--crm-success-25)] 
                    text-[var(--crm-success-600)] 
                    border-[var(--crm-success-100)]',

                'advance diploma' =>
                    'bg-[var(--crm-primary-normal)]/10 
                    text-[var(--crm-primary-normal)] 
                    border-[var(--crm-primary-normal)]/20',

                'graduate diploma' =>
                    'bg-[var(--crm-primary-purple)]/10 
                    text-[var(--crm-primary-purple)] 
                    border-[var(--crm-primary-purple)]/20',

                'bachelor' =>
                    'bg-[var(--crm-morning-light)] 
                    text-[var(--crm-primary-orange)] 
                    border-[var(--crm-primary-orange)]/20',

                'master' =>
                    'bg-[var(--crm-success-50)] 
                    text-[var(--crm-success-700)] 
                    border-[var(--crm-success-200)]',

                'master research' =>
                    'bg-[var(--crm-warning-50)] 
                    text-[var(--crm-warning-600)] 
                    border-[var(--crm-warning-200)]',

                'phd' =>
                    'bg-[var(--crm-warning-100)] 
                    text-[var(--crm-warning-700)] 
                    border-[var(--crm-warning-300)]',

                'non aqf award' =>
                    'bg-[var(--crm-primary-sky)]/10 
                    text-[var(--crm-primary-sky)] 
                    border-[var(--crm-primary-sky)]/20',

                default =>
                    'bg-muted text-muted-foreground border-border',
            },
        );
    }

    // Pastikan accessor ini selalu ikut saat model diubah jadi JSON (untuk Inertia)
    protected $appends = ['color_style'];
}