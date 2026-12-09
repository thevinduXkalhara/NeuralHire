const projects = [
                {
                    id: 1,
                    title: 'AI Customer Support Chatbot',
                    category: 'Generative AI',
                    description: 'Develop an intelligent chatbot for customer support and automated responses.',
                    skills: 'Python, NLP, Generative AI',
                    budget: 500,
                    duration: 14
                },
                {
                    id: 2,
                    title: 'Sales Forecasting Model',
                    category: 'Machine Learning',
                    description: 'Build a predictive model using historical sales data.',
                    skills: 'Python, Pandas, Machine Learning',
                    budget: 850,
                    duration: 21
                },

                {
                    id: 3,
                    title: 'Object Detection System',
                    category: 'Computer Vision',
                    description: 'Develop an AI-powered object detection and image recognition solution.',
                    skills: 'Python, OpenCV, Deep Learning',
                    budget: 1200,
                    duration: 30
                },
                {
                    id: 4,
                    title: 'Customer Sentiment Analysis',
                    category: 'Natural Language Processing',
                    description: 'Develop an AI-powered sentiment analysis system to analyze customer feedback and identify customer opinions.',
                    skills: 'Python, NLP, Transformers',
                    budget: 650,
                    duration: 18
                },
                {
                    id: 5,
                    title: 'Business Intelligence Dashboard',
                    category: 'Data Analytics',
                    description: 'Transform business data into interactive dashboards and meaningful insights to support better decision-making.',
                    skills: 'Python, SQL, Power BI',
                    budget: 950,
                    duration: 25
                },
                {
                    id: 6,
                    title: 'Intelligent Workflow Automation',
                    category: 'AI Automation',
                    description: 'Develop an intelligent automation solution to streamline repetitive business tasks and improve operational efficiency.',
                    skills: 'Python, APIs, Automation',
                    budget: 1100,
                    duration: 28
                }

            ];


const projectDetails = {

    1: {
        overview:
            'Develop an AI-powered conversational assistant that responds to customer inquiries, provides relevant information and reduces repetitive customer support tasks.',

        requirements: [
            'Natural language understanding',
            'Frequently asked question handling',
            'Conversation history support',
            'User-friendly chatbot interface'
        ],

        deliverables: [
            'Working chatbot prototype',
            'Complete source code',
            'Technical documentation',
            'Testing and evaluation report'
        ]
    },

    2: {
        overview:
            'Build a machine learning solution that analyzes historical sales data and predicts future sales trends to support business planning and decision-making.',

        requirements: [
            'Historical sales data preprocessing',
            'Exploratory data analysis',
            'Machine learning forecasting model',
            'Prediction accuracy evaluation'
        ],

        deliverables: [
            'Trained forecasting model',
            'Data analysis notebook',
            'Sales prediction visualizations',
            'Model performance report'
        ]
    },

    3: {
        overview:
            'Develop a computer vision solution capable of detecting and identifying objects in images using modern deep learning techniques.',

        requirements: [
            'Image dataset preparation',
            'Object detection model development',
            'Image recognition functionality',
            'Model accuracy and performance testing'
        ],

        deliverables: [
            'Working object detection prototype',
            'Trained computer vision model',
            'Source code and documentation',
            'Detection performance report'
        ]
    },

    4: {
        overview:
            'Create a natural language processing system that analyzes customer feedback and classifies opinions into positive, negative and neutral sentiment categories.',

        requirements: [
            'Text data cleaning and preprocessing',
            'Sentiment classification model',
            'Customer feedback analysis',
            'Sentiment visualization and evaluation'
        ],

        deliverables: [
            'Working sentiment analysis system',
            'Trained classification model',
            'Customer sentiment visualizations',
            'Technical documentation'
        ]
    },

    5: {
        overview:
            'Develop an interactive business intelligence dashboard that transforms organizational data into meaningful insights for better business decision-making.',

        requirements: [
            'Business data cleaning and integration',
            'Key performance indicator analysis',
            'Interactive charts and visualizations',
            'Dashboard filtering functionality'
        ],

        deliverables: [
            'Interactive business dashboard',
            'Prepared analytical dataset',
            'KPI and performance reports',
            'Dashboard user documentation'
        ]
    },

    6: {
        overview:
            'Develop an intelligent workflow automation solution that reduces repetitive manual activities and improves operational efficiency through automated business processes.',

        requirements: [
            'Business workflow analysis',
            'Automated task execution',
            'Integration with relevant APIs',
            'Error handling and workflow testing'
        ],

        deliverables: [
            'Working automation prototype',
            'Workflow source code',
            'System integration documentation',
            'Automation testing report'
        ]
    }

};


/* Combine project information with full details */

module.exports = projects.map(project => ({
    ...project,
    ...projectDetails[project.id]
}));
           