import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';

// Touch monaco so it is bundled locally (no CDN).
void monaco;

// Define the self type to include MonacoEnvironment
self.MonacoEnvironment = {
    getWorker(_: any, label: string) {
        if (label === 'json') {
            return new jsonWorker();
        }
        if (label === 'html' || label === 'handlebars' || label === 'razor' || label === 'xml') {
            return new htmlWorker();
        }
        return new editorWorker();
    }
};

// monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true);
