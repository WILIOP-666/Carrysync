<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class DocumentationController extends Controller
{
    public function index()
    {
        return Inertia::render('doc/index');
    }

    public function architecture()
    {
        return Inertia::render('doc/architecture');
    }

    public function structure()
    {
        return Inertia::render('doc/structure');
    }

    public function dataModels()
    {
        return Inertia::render('doc/data-models');
    }

    public function apiRoutes()
    {
        return Inertia::render('doc/api-routes');
    }

    public function frontend()
    {
        return Inertia::render('doc/frontend');
    }

    public function components()
    {
        return Inertia::render('doc/components');
    }

    public function uiLibrary()
    {
        return Inertia::render('doc/ui-library');
    }

    public function styleGuide()
    {
        return Inertia::render('doc/style-guide');
    }

    public function workflowSystem()
    {
        return Inertia::render('doc/workflow-system');
    }

    public function branchGuideline()
    {
        return Inertia::render('doc/branch-guideline');
    }

    public function prGuideline()
    {
        return Inertia::render('doc/pr-guideline');
    }

    public function qaGuideline()
    {
        return Inertia::render('doc/qa-guideline');
    }
}
