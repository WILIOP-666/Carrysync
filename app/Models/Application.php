<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Application extends Model
{
    protected $primaryKey = 'application_id';

    protected $fillable = [
        'workflow_id',
        'partner_id',
        'product_id',
        'client_id',
        'sales_forecast',
        'status',
        'started_date',
    ];

    protected $casts = [
        'started_date' => 'date',
        'sales_forecast' => 'integer',
    ];

    /**
     * Get the workflow that owns the application
     */
    public function workflow(): BelongsTo
    {
        return $this->belongsTo(Workflow::class, 'workflow_id', 'workflow_id');
    }

    /**
     * Get the partner that owns the application
     */
    public function partner(): BelongsTo
    {
        return $this->belongsTo(Partner::class, 'partner_id', 'partner_id');
    }

    /**
     * Get the product that owns the application
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'product_id');
    }

    /**
     * Get the client that owns the application
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'client_id', 'client_id');
    }
}
