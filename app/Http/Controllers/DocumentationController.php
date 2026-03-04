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

    public function socialAuth()
    {
        return Inertia::render('doc/social-auth');
    }

    public function applicationManagement()
    {
        return Inertia::render('doc/application-management');
    }

    public function clientManagement()
    {
        return Inertia::render('doc/client-management');
    }

    public function partners()
    {
        return Inertia::render('doc/partners');
    }

    public function teamPermissions()
    {
        return Inertia::render('doc/team-permissions');
    }

    public function companyBranch()
    {
        return Inertia::render('doc/company-branch');
    }

    public function manageTags()
    {
        return Inertia::render('doc/manage-tags');
    }
}
