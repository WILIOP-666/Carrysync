import { useState, useEffect } from 'react';
import axios from 'axios';
import { WorkflowTabs } from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/workflowTabs';

interface TasksProps {
    applicationId: string;
}

export default function Tasks({ applicationId }: TasksProps) {
    const [stages, setStages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, [applicationId]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/client-applications/${applicationId}/tasks`);
            setStages(response.data.stages || []);
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setError('Failed to load tasks. Please try again.');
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
            <div className="flex items-center justify-center p-12">
                <div className="text-gray-500">Loading tasks...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <div className="text-red-500 mb-4">{error}</div>
                <button
                    onClick={fetchTasks}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <WorkflowTabs
                applicationId={applicationId}
                stages={stages}
                users={users}
                onTaskCreated={handleTaskCreated}
                onTaskUpdated={handleTaskUpdated}
                onTaskDeleted={handleTaskDeleted}
            />
        </div>
    );
}