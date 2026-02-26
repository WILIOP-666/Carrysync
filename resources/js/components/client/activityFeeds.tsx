import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import ArticleIcon from '@mui/icons-material/Article';

function ActivityItem({ activity, isLast }: { activity: any; isLast: boolean }) {
  const getActivityIcon = () => {
    switch (activity.type) {
      case 'email':
        return <EmailOutlinedIcon sx={{ fontSize: 16, color: '#4B5563' }} />;
      case 'task':
        return <AssignmentOutlinedIcon sx={{ fontSize: 16, color: '#4B5563' }} />;
      case 'meeting':
        return <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: '#4B5563' }} />;
      default:
        return null;
    }
  };

  return (
    <TimelineItem sx={{ minHeight: 'auto', mb: isLast ? 0 : 3 }}>
      <TimelineSeparator>
        <TimelineDot
          sx={{
            bgcolor: '#6366F1',
            boxShadow: 'none',
            width: 18,
            height: 18,
            margin: '4px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            padding: 0,
          }}
        >
          <CheckCircleIcon sx={{ fontSize: 12, color: 'white' }} />
        </TimelineDot>
        
        <TimelineConnector 
          sx={{ 
            bgcolor: '#E5E7EB',
            width: 2,
            minHeight: 8,
          }} 
        />
        
        <TimelineDot
          sx={{
            bgcolor: 'white',
            boxShadow: 'none',
            width: 32,
            height: 32,
            margin: '4px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #D1D5DB',
            padding: 0,
          }}
        >
          {getActivityIcon()}
        </TimelineDot>
        
        {!isLast && (
          <TimelineConnector 
            sx={{ 
              bgcolor: '#E5E7EB',
              width: 2,
              minHeight: 24,
            }} 
          />
        )}
      </TimelineSeparator>

      <TimelineContent sx={{ pb: 0, pr: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <img
            src={activity.actor.avatar}
            alt={activity.actor.name}
            className="w-5 h-5 rounded-full"
          />
          <span className="text-sm font-medium text-gray-900">
            {activity.actor.name}
          </span>
          <span className="text-sm text-gray-600">{activity.action}</span>
          <span className="text-xs text-gray-400 ml-auto">
            {activity.timestamp}
          </span>
        </div>

        {/* Content Card */}
        <div className="ml-7 bg-gray-50 rounded-lg p-4 space-y-3">
          {/* Title/Name */}
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              {activity.details?.name && (
                <p className="text-sm font-medium text-gray-900 mb-1">
                  {activity.details.name}
                </p>
              )}
              {activity.details?.email && (
                <p className="text-sm text-blue-600">
                  {activity.details.email}
                </p>
              )}
              {activity.details?.time && (
                <p className="text-sm text-gray-600">
                  {activity.details.time}
                </p>
              )}
            </div>
          </div>

          {/* Assignee */}
          {activity.details?.assignee && (
            <div className="flex items-center gap-2">
              <img
                src={activity.details.assignee.avatar}
                alt={activity.details.assignee.name}
                className="w-5 h-5 rounded-full"
              />
              <span className="text-sm text-gray-700">
                {activity.details.assignee.name}
              </span>
            </div>
          )}

          {/* Description */}
          {activity.details?.description && (
            <p className="text-sm text-gray-600 leading-relaxed">
              {activity.details.description}
            </p>
          )}

          {/* Files */}
          {activity.details?.files?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {activity.details.files.map((file: any) => (
                <div
                  key={file.name}
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-white border border-gray-200"
                >
                  {file.type === 'doc' ? (
                    <ArticleIcon sx={{ fontSize: 16, color: '#1570EF' }} />
                  ) : (
                    <DescriptionIcon sx={{ fontSize: 16, color: '#079455' }} />
                  )}
                  <span className="text-xs text-gray-700 font-medium">
                    {file.name}
                  </span>
                </div>
              ))}

              {activity.details.fileCount > activity.details.files.length && (
                <span className="text-xs text-gray-500 font-medium">
                  +{activity.details.fileCount - activity.details.files.length}
                </span>
              )}
            </div>
          )}
        </div>
      </TimelineContent>
    </TimelineItem>
  );
}

// Sample data
const SAMPLE_ACTIVITIES = [
  {
    id: '1',
    type: 'email',
    actor: {
      name: 'Raja Swarnakar',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Raja',
    },
    action: 'sent an email',
    timestamp: '12 minutes ago',
    details: {
      name: 'Nisha Giri Puri',
      email: 'example@gmail.com',
      description:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus egestas nulla a ex hendrerit, sed pharetra augue lobortis. Pellentesque tincidunt nisl sit amet dictum ultrices. Vivamus lobortis quam ut pulvinar dignissim.',
      files: [
        { name: 'Report.doc', type: 'doc', color: '#1570EF' },
        { name: 'Report.xlsx', type: 'xlsx', color: '#079455' },
      ],
      fileCount: 5,
    },
  },
  {
    id: '2',
    type: 'task',
    actor: {
      name: 'Raja Swarnakar',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Raja2',
    },
    action: 'Created a task',
    timestamp: '2 hours ago',
    details: {
      name: 'Task Title',
      description:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus egestas nulla a ex hendrerit, sed pharetra augue lobortis. Pellentesque tincidunt nisl sit amet dictum ultrices. Vivamus lobortis quam ut pulvinar dignissim.',
      assignee: {
        name: 'Assignee',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Assignee2',
      },
      files: [
        { name: 'Report.doc', type: 'doc', color: '#1570EF' },
        { name: 'Report.xlsx', type: 'xlsx', color: '#079455' },
      ],
      fileCount: 5,
    },
  },
  {
    id: '3',
    type: 'meeting',
    actor: {
      name: 'Raja Swarnakar',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Raja3',
    },
    action: 'Scheduled a meeting',
    timestamp: '2 hours ago',
    details: {
      name: 'Appointment Name',
      time: '6:00pm - 8:45pm',
    },
  },
];

export default function ActivityPage() {
  return (
    // Overlay blur "under development"
    <div className="relative">
      <div className="absolute inset-0 bg-white/50 backdrop-blur-xs flex items-center justify-center z-10">
        <div className="flex flex-col gap-2 items-center justify-center">
          <h1 className="text-base text-crm-grey-h1 font-medium">Ups, This Features this under development</h1>
          <span className="text-xs text-crm-grey-h3 ">We're working on it, stay tuned!</span>
        </div>
      </div>
    
    <div className="bg-white w-full">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-sm font-medium text-gray-900">Overview</h2>
      </div>

      <Timeline
        sx={{
          padding: '16px 24px',
          margin: 0,
          '& .MuiTimelineItem-root': {
            minHeight: 'auto',
            '&:before': {
              display: 'none',
            },
          },
          '& .MuiTimelineContent-root': {
            paddingTop: 0,
          },
        }}
      >
        {SAMPLE_ACTIVITIES.map((item, index) => (
          <ActivityItem 
            key={item.id} 
            activity={item} 
            isLast={index === SAMPLE_ACTIVITIES.length - 1}
          />
        ))}
      </Timeline>
    </div>
    </div>
  );
}

