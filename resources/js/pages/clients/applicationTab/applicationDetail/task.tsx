import { useState, useEffect } from 'react';
import axios from 'axios';
import { WorkflowTabs } from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/workflowTabs';
import { Skeleton } from '@mui/material';
import { Stack } from '@mui/system';

interface TasksProps {
    applicationId: string;
}

export default function Tasks({ applicationId }: TasksProps) {
    const [stages, setStages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (applicationId) {
            fetchTasks();
            fetchUsers();
        }
    }, [applicationId]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const response = await axios.get(`/client-applications/${applicationId}/tasks`);
            
            setStages(response.data.stages || []);
        } catch (error: any) {
            console.error('Error fetching tasks:', error);
            console.error('Error response:', error.response?.data);
            
            setError(error.response?.data?.message || 'Failed to load tasks. Please try again.');
            setStages([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await axios.get(`/client-applications/${applicationId}/tasks-users`);
            
            setUsers(response.data.users || []);
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        }
    };

    const handleTaskCreated = () => {
        fetchTasks();
        // Notify other components that might need to refresh
        window.dispatchEvent(new CustomEvent('activityCreated'));
    };

    const handleTaskUpdated = () => {
        fetchTasks();
        window.dispatchEvent(new CustomEvent('activityCreated'));
    };

    const handleTaskDeleted = () => {
        fetchTasks();
        window.dispatchEvent(new CustomEvent('activityCreated'));
    };

    if (loading) {
        return (
            <div className="flex gap-4 h-full p-6">
                <Stack spacing={2} className='w-full'>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                    <div className="flex w-full justify-center items-center gap-2">
                        <Skeleton variant="circular" width={25} height={25} />
                        <Skeleton height={40} className='w-full' />
                    </div>
                </Stack>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <div className="mb-4 rounded-lg bg-red-50 p-4 text-center">
                    <svg
                        className="mx-auto mb-2 h-12 w-12 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                    <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
                <button
                    onClick={() => {
                        fetchTasks();
                        fetchUsers();
                    }}
                    className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!applicationId) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="text-center">
                    <p className="text-sm text-gray-500">No application selected</p>
                </div>
            </div>
        );
    }

    return (
        <WorkflowTabs
            applicationId={applicationId}
            stages={stages}
            users={users}
            onTaskCreated={handleTaskCreated}
            onTaskUpdated={handleTaskUpdated}
            onTaskDeleted={handleTaskDeleted}
        />
    );
}