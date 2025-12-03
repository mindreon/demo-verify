// 服务模板数据
export const serviceTemplates = [
    {
        id: 'template-1',
        name: '图像分类训练',
        description: '使用 ResNet-50 模型和 ImageNet 数据集进行图像分类任务训练',
        icon: '🖼️',
        tags: ['计算机视觉', '分类', 'ResNet'],
        serviceType: 'training',
        image: 'img-1', // pytorch:1.9.0-cuda11.1-cudnn8-runtime
        model: 'mod-1', // ResNet-50
        dataset: 'ds-1', // ImageNet-1k
        parameters: {
            batchSize: 32,
            learningRate: 0.001,
            epochs: 100,
            optimizer: 'Adam',
            gpuCount: 2
        }
    },
    {
        id: 'template-2',
        name: '文本生成训练',
        description: '使用 GPT-2 模型进行文本生成任务训练',
        icon: '✍️',
        tags: ['自然语言处理', '文本生成', 'GPT'],
        serviceType: 'training',
        image: 'img-1', // pytorch:1.9.0-cuda11.1-cudnn8-runtime
        model: 'mod-4', // GPT-2
        dataset: 'ds-4', // GLUE
        parameters: {
            batchSize: 16,
            learningRate: 0.0001,
            epochs: 50,
            optimizer: 'AdamW',
            gpuCount: 4
        }
    },
    {
        id: 'template-3',
        name: '目标检测训练',
        description: '使用 YOLOv5 模型和 COCO 数据集进行目标检测任务训练',
        icon: '🎯',
        tags: ['计算机视觉', '目标检测', 'YOLO'],
        serviceType: 'training',
        image: 'img-1', // pytorch:1.9.0-cuda11.1-cudnn8-runtime
        model: 'mod-3', // YOLOv5s
        dataset: 'ds-2', // COCO 2017
        parameters: {
            batchSize: 16,
            learningRate: 0.01,
            epochs: 300,
            optimizer: 'SGD',
            gpuCount: 2
        }
    },
    {
        id: 'template-4',
        name: '语音识别训练',
        description: '使用 Whisper 模型和 Common Voice 数据集进行语音识别训练',
        icon: '🎤',
        tags: ['音频', '语音识别', 'Whisper'],
        serviceType: 'training',
        image: 'img-1', // pytorch:1.9.0-cuda11.1-cudnn8-runtime
        model: 'mod-6', // Whisper Large v2
        dataset: 'ds-5', // Common Voice
        parameters: {
            batchSize: 8,
            learningRate: 0.0001,
            epochs: 100,
            optimizer: 'AdamW',
            gpuCount: 4
        }
    },
    {
        id: 'template-5',
        name: '图像生成推理',
        description: '部署 Stable Diffusion 模型进行文本到图像生成推理服务',
        icon: '🎨',
        tags: ['计算机视觉', '图像生成', 'Stable Diffusion'],
        serviceType: 'inference',
        image: 'img-1', // pytorch:1.9.0-cuda11.1-cudnn8-runtime
        model: 'mod-5', // Stable Diffusion v1-4
        dataset: null,
        parameters: {
            maxBatchSize: 4,
            gpuCount: 1,
            inferenceSteps: 50,
            guidanceScale: 7.5
        }
    },
    {
        id: 'template-6',
        name: '问答模型评估',
        description: '使用 BERT 模型和 SQuAD 数据集进行问答任务评估',
        icon: '❓',
        tags: ['自然语言处理', '问答', 'BERT'],
        serviceType: 'evaluation',
        image: 'img-2', // tensorflow:2.6.0-gpu
        model: 'mod-2', // BERT-Base-Uncased
        dataset: 'ds-3', // SQuAD 2.0
        parameters: {
            batchSize: 32,
            gpuCount: 1,
            metrics: ['F1', 'EM']
        }
    }
];
