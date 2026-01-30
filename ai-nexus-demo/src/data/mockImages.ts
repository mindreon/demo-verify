export interface ImageInfo {
    name: string;
    version: string;
    architectures: ('amd64' | 'arm64')[];
    description?: string;
}

export const mockImages: ImageInfo[] = [
    {
        name: 'llama2-chat',
        version: 'v1.2.0',
        architectures: ['amd64', 'arm64'],
        description: 'Llama 2 Chat Model'
    },
    {
        name: 'resnet-50',
        version: 'v1',
        architectures: ['amd64'],
        description: 'ResNet 50 Image Classification'
    },
    {
        name: 'yolov8',
        version: 'v8.0',
        architectures: ['amd64', 'arm64'],
        description: 'YOLOv8 Object Detection'
    },
    {
        name: 'stable-diffusion',
        version: 'v1.5',
        architectures: ['amd64'],
        description: 'Stable Diffusion Text to Image'
    },
    {
        name: 'bert-base',
        version: 'uncased',
        architectures: ['amd64', 'arm64'],
        description: 'BERT Base Model'
    },
    {
        name: 'chatglm3',
        version: '6b',
        architectures: ['amd64'], // Mocking that this only supports amd64
        description: 'ChatGLM3 6B Model'
    }
];

export const getSupportedArchitectures = (imageName: string): ('amd64' | 'arm64')[] => {
    const image = mockImages.find(img => imageName.includes(img.name));
    return image ? image.architectures : ['amd64', 'arm64']; // Default to both if unknown
};
