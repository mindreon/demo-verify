export const images = [
    { id: 'img-1', name: 'pytorch:1.9.0-cuda11.1-cudnn8-runtime', tags: ['pytorch', 'cuda11'] },
    { id: 'img-2', name: 'tensorflow:2.6.0-gpu', tags: ['tensorflow', 'gpu'] },
    { id: 'img-3', name: 'python:3.8-slim', tags: ['python', 'cpu'] },
];

export const models = [
    {
        id: 'mod-1',
        name: 'ResNet-50',
        author: 'Microsoft',
        description: 'ResNet-50 is a convolutional neural network that is 50 layers deep. You can load a pretrained version of the network trained on more than a million images from the ImageNet database.',
        tags: ['计算机视觉', '分类', 'PyTorch'],
        libraries: ['PyTorch', 'TensorFlow'],
        tasks: ['图像分类'],
        downloads: '10M+',
        likes: '5.2k',
        updatedAt: '2 days ago'
    },
    {
        id: 'mod-2',
        name: 'BERT-Base-Uncased',
        author: 'Google',
        description: 'BERT is a transformers model pretrained on a large corpus of English data in a self-supervised fashion.',
        tags: ['自然语言处理', 'Transformer', 'TensorFlow'],
        libraries: ['TensorFlow', 'PyTorch', 'JAX'],
        tasks: ['遮罩填充', '问答'],
        downloads: '50M+',
        likes: '12k',
        updatedAt: '1 week ago'
    },
    {
        id: 'mod-3',
        name: 'YOLOv5s',
        author: 'Ultralytics',
        description: 'YOLOv5 is a family of object detection architectures and models pretrained on the COCO dataset.',
        tags: ['计算机视觉', '目标检测', 'PyTorch'],
        libraries: ['PyTorch'],
        tasks: ['目标检测'],
        downloads: '5M+',
        likes: '8.9k',
        updatedAt: '3 days ago'
    },
    {
        id: 'mod-4',
        name: 'GPT-2',
        author: 'OpenAI',
        description: 'GPT-2 is a transformers model pretrained on a very large corpus of English data in a self-supervised fashion.',
        tags: ['自然语言处理', '文本生成', 'PyTorch'],
        libraries: ['PyTorch', 'TensorFlow'],
        tasks: ['文本生成'],
        downloads: '25M+',
        likes: '15k',
        updatedAt: '1 month ago'
    },
    {
        id: 'mod-5',
        name: 'Stable Diffusion v1-4',
        author: 'CompVis',
        description: 'Stable Diffusion is a latent text-to-image diffusion model capable of generating photo-realistic images given any text input.',
        tags: ['计算机视觉', '图像生成', 'Diffusers'],
        libraries: ['PyTorch', 'Diffusers'],
        tasks: ['文本转图像'],
        downloads: '8M+',
        likes: '25k',
        updatedAt: '2 weeks ago'
    },
    {
        id: 'mod-6',
        name: 'Whisper Large v2',
        author: 'OpenAI',
        description: 'Whisper is a general-purpose speech recognition model. It is trained on a large dataset of diverse audio and is also a multitasking model that can perform multilingual speech recognition, speech translation, and language identification.',
        tags: ['音频', '语音识别', 'PyTorch'],
        libraries: ['PyTorch'],
        tasks: ['自动语音识别'],
        downloads: '2M+',
        likes: '4.5k',
        updatedAt: '5 days ago'
    }
];

export const datasets = [
    {
        id: 'ds-1',
        name: 'ImageNet-1k',
        author: 'Stanford',
        description: 'The ImageNet dataset contains 14,197,122 annotated images according to the WordNet hierarchy.',
        tags: ['计算机视觉', '分类', '大规模'],
        tasks: ['图像分类'],
        downloads: '500k+',
        likes: '2.1k',
        updatedAt: '1 year ago',
        size: '150 GB'
    },
    {
        id: 'ds-2',
        name: 'COCO 2017',
        author: 'Microsoft',
        description: 'COCO is a large-scale object detection, segmentation, and captioning dataset.',
        tags: ['计算机视觉', '目标检测'],
        tasks: ['目标检测', '实例分割'],
        downloads: '800k+',
        likes: '3.5k',
        updatedAt: '2 years ago',
        size: '25 GB'
    },
    {
        id: 'ds-3',
        name: 'SQuAD 2.0',
        author: 'Stanford',
        description: 'Stanford Question Answering Dataset (SQuAD) is a reading comprehension dataset, consisting of questions posed by crowdworkers on a set of Wikipedia articles.',
        tags: ['自然语言处理', '问答'],
        tasks: ['问答'],
        downloads: '1M+',
        likes: '1.8k',
        updatedAt: '3 years ago',
        size: '50 MB'
    },
    {
        id: 'ds-4',
        name: 'GLUE',
        author: 'NYU',
        description: 'General Language Understanding Evaluation (GLUE) benchmark is a collection of resources for training, evaluating, and analyzing natural language understanding systems.',
        tags: ['自然语言处理', '基准测试'],
        tasks: ['文本分类', '情感分析'],
        downloads: '2M+',
        likes: '1.2k',
        updatedAt: '4 years ago',
        size: '10 MB'
    },
    {
        id: 'ds-5',
        name: 'Common Voice',
        author: 'Mozilla',
        description: 'Common Voice is a publicly available voice dataset, powered by the voices of volunteers around the world.',
        tags: ['音频', '语音识别', '多语言'],
        tasks: ['自动语音识别'],
        downloads: '300k+',
        likes: '5k',
        updatedAt: '1 month ago',
        size: '80 GB'
    },
    {
        id: 'ds-6',
        name: 'MNIST',
        author: 'Yann LeCun',
        description: 'The MNIST database of handwritten digits, available from this page, has a training set of 60,000 examples, and a test set of 10,000 examples.',
        tags: ['计算机视觉', '分类', '经典'],
        tasks: ['图像分类'],
        downloads: '100M+',
        likes: '10k',
        updatedAt: '10 years ago',
        size: '11 MB'
    }
];
