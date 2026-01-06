import React, { useRef, useEffect } from 'react';
import './DocxEditor.css';

const DocxEditor = ({ value, onChange, onFileLoad }) => {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && value !== undefined) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text');
    document.execCommand('insertText', false, text);
    handleInput();
  };

  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  };

  const insertTable = () => {
    const rows = prompt('Number of rows:', '3');
    const cols = prompt('Number of columns:', '3');
    if (rows && cols) {
      let html = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0;"><tbody>';
      
      // Header row
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html += `<th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; text-align: left;">Header ${c + 1}</th>`;
      }
      html += '</tr>';
      
      // Data rows
      for (let r = 1; r < rows; r++) {
        html += '<tr>';
        for (let c = 0; c < cols; c++) {
          html += `<td style="border: 1px solid #ddd; padding: 8px;">Cell ${r},${c + 1}</td>`;
        }
        html += '</tr>';
      }
      
      html += '</tbody></table>';
      
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const div = document.createElement('div');
        div.innerHTML = html;
        const fragment = document.createDocumentFragment();
        while (div.firstChild) {
          fragment.appendChild(div.firstChild);
        }
        range.insertNode(fragment);
      } else {
        editorRef.current.innerHTML += html;
      }
      
      handleInput();
    }
  };

  const insertPlaceholder = (tagName) => {
    const placeholder = `{${tagName}}`;
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = document.createTextNode(placeholder);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editorRef.current.innerHTML += placeholder;
    }
    handleInput();
  };

  const showPlaceholderMenu = () => {
    const placeholders = [
      'company_name',
      'abn_number',
      'email',
      'phone',
      'address',
      'director_name',
      'director_email',
      'director_phone'
    ];
    
    const selected = prompt(
      `Enter placeholder tag name (or select from list):\n${placeholders.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\nOr type custom tag:`,
      ''
    );
    
    if (selected) {
      // Check if it's a number (selection from list)
      const num = parseInt(selected);
      if (num >= 1 && num <= placeholders.length) {
        insertPlaceholder(placeholders[num - 1]);
      } else {
        // Custom tag
        insertPlaceholder(selected.trim());
      }
    }
  };

  return (
    <div className="docx-editor-container">
      <div className="editor-toolbar">
        <button
          type="button"
          className="toolbar-btn"
          onClick={showPlaceholderMenu}
          title="Insert Placeholder Tag"
        >
          🏷️ Insert Tag
        </button>
        <div className="toolbar-info">
          <small>Use tags like {'{company_name}'}, {'{email}'}, etc. in your template</small>
        </div>
      </div>
      
      <div className="formatting-toolbar">
        <div className="toolbar-group">
          <select 
            className="toolbar-select"
            onChange={(e) => execCommand('formatBlock', e.target.value)}
            defaultValue=""
          >
            <option value="">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="h5">Heading 5</option>
            <option value="h6">Heading 6</option>
          </select>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('bold')}
            title="Bold"
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('italic')}
            title="Italic"
          >
            <em>I</em>
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('underline')}
            title="Underline"
          >
            <u>U</u>
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('strikeThrough')}
            title="Strikethrough"
          >
            <s>S</s>
          </button>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('justifyLeft')}
            title="Align Left"
          >
            ⬅
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('justifyCenter')}
            title="Align Center"
          >
            ⬌
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('justifyRight')}
            title="Align Right"
          >
            ➡
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('justifyFull')}
            title="Justify"
          >
            ⬌
          </button>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('insertUnorderedList')}
            title="Bullet List"
          >
            •
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('insertOrderedList')}
            title="Numbered List"
          >
            1.
          </button>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={insertTable}
            title="Insert Table"
          >
            📊
          </button>
        </div>

        <div className="toolbar-group">
          <input
            type="color"
            className="toolbar-color-input"
            onChange={(e) => execCommand('foreColor', e.target.value)}
            title="Text Color"
          />
          <input
            type="color"
            className="toolbar-color-input"
            onChange={(e) => execCommand('backColor', e.target.value)}
            title="Background Color"
          />
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => execCommand('removeFormat')}
            title="Remove Formatting"
          >
            🧹
          </button>
        </div>
      </div>

      <div
        ref={editorRef}
        className="docx-editor-content"
        contentEditable
        onInput={handleInput}
        onPaste={handlePaste}
        suppressContentEditableWarning
        data-placeholder="Start typing or create your document content..."
      />
    </div>
  );
};

export default DocxEditor;
