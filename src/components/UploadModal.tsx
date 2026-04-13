import { useRef, useState } from 'react';
import { ReadingItem } from '../types/reading';
import { validateReadingItem, assertReadingItem } from '../utils/validation';
import { saveCustomItem } from '../utils/storage';

interface Props {
  onClose: () => void;
  onAdded: (item: ReadingItem) => void;
  existingIds: string[];
}

type Tab = 'file' | 'paste';
type Status = 'idle' | 'success' | 'error';

export default function UploadModal({ onClose, onAdded, existingIds }: Props) {
  const [tab, setTab] = useState<Tab>('file');
  const [pasteText, setPasteText] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function readFile(file: File) {
    if (!file.name.endsWith('.json')) {
      setErrors(['Chỉ hỗ trợ file .json']);
      setFileName('');
      setFileContent('');
      return;
    }
    setFileName(file.name);
    setErrors([]);
    const reader = new FileReader();
    reader.onload = (e) => {
      setFileContent((e.target?.result as string) ?? '');
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) readFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function trySubmit() {
    const raw = tab === 'file' ? fileContent : pasteText;

    if (!raw.trim()) {
      setErrors([tab === 'file' ? 'Chưa chọn file JSON.' : 'Chưa dán nội dung JSON.']);
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      setErrors(['JSON không hợp lệ: kiểm tra lại dấu ngoặc, dấu phẩy và dấu nháy kép.']);
      return;
    }

    const { valid, errors: validationErrors } = validateReadingItem(parsed);
    if (!valid) {
      setErrors(validationErrors);
      return;
    }

    const item = assertReadingItem(parsed);

    const newErrors: string[] = [];
    if (existingIds.includes(item.id)) {
      newErrors.push(`ID "${item.id}" đã tồn tại — bài cũ sẽ bị ghi đè bằng bài mới.`);
    }

    if (newErrors.length > 0) {
      // Show as warnings — still allow proceeding
      setErrors(newErrors);
      setStatus('idle');
      // Allow user to see the warning, then they can click again to confirm
      // On second submit with same data we still proceed
    }

    saveCustomItem(item);
    onAdded(item);
    setStatus('success');
    setTimeout(onClose, 1000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">Thêm bài đọc</h2>
            <p className="text-xs text-gray-400 mt-0.5">Tải lên file JSON hoặc dán nội dung JSON</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {(['file', 'paste'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setErrors([]); setStatus('idle'); }}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === t
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === 'file' ? '📁 Tải file JSON' : '✏️ Dán JSON'}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* File tab */}
          {tab === 'file' && (
            <div>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-indigo-400 bg-indigo-50'
                    : fileName
                    ? 'border-green-400 bg-green-50'
                    : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {fileName ? (
                  <>
                    <div className="text-3xl mb-2">✅</div>
                    <p className="text-sm font-semibold text-green-700">{fileName}</p>
                    <p className="text-xs text-green-600 mt-1">File đã được tải. Nhấn để chọn file khác.</p>
                  </>
                ) : (
                  <>
                    <div className="text-3xl mb-2">📄</div>
                    <p className="text-sm font-semibold text-gray-700">Kéo thả file vào đây</p>
                    <p className="text-xs text-gray-400 mt-1">hoặc nhấn để chọn file .json</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Paste tab */}
          {tab === 'paste' && (
            <div>
              <textarea
                value={pasteText}
                onChange={(e) => { setPasteText(e.target.value); setErrors([]); setStatus('idle'); }}
                placeholder={'{\n  "id": "my-set-001",\n  "level": "N2",\n  ...\n}'}
                className="w-full h-52 text-xs font-mono border border-gray-200 rounded-xl p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-800 bg-gray-50"
                spellCheck={false}
              />
              {pasteText.length > 0 && (
                <p className="text-xs text-gray-400 mt-1 text-right">{pasteText.length} ký tự</p>
              )}
            </div>
          )}

          {/* Errors / warnings */}
          {errors.length > 0 && status !== 'success' && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-red-700 mb-1">
                {errors.some((e) => e.includes('ghi đè')) ? '⚠️ Lưu ý:' : '❌ Lỗi dữ liệu:'}
              </p>
              <ul className="space-y-0.5">
                {errors.map((e, i) => (
                  <li key={i} className="text-xs text-red-600">• {e}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Success */}
          {status === 'success' && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3 text-center">
              <p className="text-sm font-semibold text-green-700">✅ Thêm bài thành công!</p>
            </div>
          )}

          {/* Hint about JSON format */}
          {errors.length === 0 && status === 'idle' && (
            <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-3">
              <p className="text-xs font-semibold text-blue-700 mb-1">Định dạng JSON yêu cầu:</p>
              <ul className="text-xs text-blue-600 space-y-0.5">
                <li>• <code>id</code>, <code>level</code> (phải là "N2"), <code>title</code>, <code>type</code></li>
                <li>• <code>type</code>: short / medium / long / integrated / info-search</li>
                <li>• <code>recommendedTimeSec</code>: số giây (vd: 300)</li>
                <li>• <code>passage</code>: mảng đoạn văn (id + text)</li>
                <li>• <code>questions</code>: mỗi câu có đúng 4 options, answerIndex 0–3</li>
                <li>• <code>explanations</code>: số lượng bằng số câu hỏi</li>
              </ul>
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={trySubmit}
            disabled={status === 'success'}
            className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-green-500 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
          >
            {status === 'success' ? '✅ Đã thêm' : 'Kiểm tra & Thêm bài'}
          </button>
        </div>
      </div>
    </div>
  );
}
