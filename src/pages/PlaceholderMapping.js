import React from 'react';
import './PlaceholderMapping.css';

const PlaceholderMapping = () => {
  // Customer Information Placeholders
  const customerPlaceholders = [
    {
      placeholder: '{{company_name}}',
      description: 'Customer company name',
      example: 'Acme Corporation',
      category: 'Customer Information',
    },
    {
      placeholder: '{{abn_number}}',
      description: 'Customer ABN (Australian Business Number)',
      example: '12 345 678 901',
      category: 'Customer Information',
    },
    {
      placeholder: '{{email}}',
      description: 'Customer email address',
      example: 'contact@acme.com',
      category: 'Customer Information',
    },
    {
      placeholder: '{{phone}}',
      description: 'Customer phone number',
      example: '+61 2 1234 5678',
      category: 'Customer Information',
    },
    {
      placeholder: '{{address}}',
      description: 'Customer physical address',
      example: '123 Main St, Sydney NSW 2000',
      category: 'Customer Information',
    },
  ];

  // First Director Placeholders (Backward Compatibility)
  const firstDirectorPlaceholders = [
    {
      placeholder: '{{director_name}}',
      description: 'First director\'s full name',
      example: 'John Smith',
      category: 'Director Information',
    },
    {
      placeholder: '{{director_email}}',
      description: 'First director\'s email address',
      example: 'john.smith@acme.com',
      category: 'Director Information',
    },
    {
      placeholder: '{{director_phone}}',
      description: 'First director\'s phone number',
      example: '+61 2 1234 5679',
      category: 'Director Information',
    },
  ];

  // Indexed Director Placeholders (0-9)
  const indexedDirectorPlaceholders = [];
  for (let i = 0; i < 10; i++) {
    indexedDirectorPlaceholders.push(
      {
        placeholder: `{{director_${i}_name}}`,
        description: `Director ${i + 1}'s name (index ${i})`,
        example: i === 0 ? 'John Smith' : i === 1 ? 'Jane Doe' : `Director ${i + 1} Name`,
        category: 'Director Information',
      },
      {
        placeholder: `{{director_${i}_email}}`,
        description: `Director ${i + 1}'s email (index ${i})`,
        example: i === 0 ? 'john.smith@acme.com' : i === 1 ? 'jane.doe@acme.com' : `director${i + 1}@acme.com`,
        category: 'Director Information',
      },
      {
        placeholder: `{{director_${i}_phone}}`,
        description: `Director ${i + 1}'s phone (index ${i})`,
        example: i === 0 ? '+61 2 1234 5679' : i === 1 ? '+61 2 1234 5680' : `+61 2 1234 56${80 + i}`,
        category: 'Director Information',
      }
    );
  }

  // Image Placeholders
  const imagePlaceholders = [
    {
      placeholder: '{{logo}}',
      description: 'Customer company logo (image) - maintains aspect ratio, 3 inches width',
      example: '[Company Logo Image]',
      category: 'Images',
    },
    {
      placeholder: '{{headerImage}}',
      description: 'Customer company logo (header image) - fixed size 3x1 inches',
      example: '[Header Logo Image]',
      category: 'Images',
    },
  ];

  // Combine all placeholders
  const placeholders = [
    ...customerPlaceholders,
    ...firstDirectorPlaceholders,
    ...indexedDirectorPlaceholders,
    ...imagePlaceholders,
  ];

  const exampleTemplate = `Dear {{company_name}},

{{logo}}

This document is prepared for {{company_name}} (ABN: {{abn_number}}).

Company Details:
- Company Name: {{company_name}}
- ABN Number: {{abn_number}}
- Email: {{email}}
- Phone: {{phone}}
- Address: {{address}}

Director Information (First Director):
- Director Name: {{director_name}}
- Director Email: {{director_email}}
- Director Phone: {{director_phone}}

All Directors (using indexed placeholders):
- Director 1: {{director_0_name}} ({{director_0_email}})
- Director 2: {{director_1_name}} ({{director_1_email}})
- Director 3: {{director_2_name}} ({{director_2_email}})
- Director 4: {{director_3_name}} ({{director_3_email}})
- Director 5: {{director_4_name}} ({{director_4_email}})

Thank you for your business.

Best regards,
Document Management System`;

  const loopExampleTemplate = `{% for director in directors %}
Director: {{ director.name }}
Email: {{ director.email }}
Phone: {{ director.phone }}
{% endfor %}`;

  return (
    <div className="placeholder-mapping-page">
      <div className="page-header">
        <div>
          <h1>Placeholder Mapping Guide</h1>
          <p>Learn how to use placeholders in templates to automatically fill customer information</p>
        </div>
      </div>

      <div className="content-section">
        <div className="info-box">
          <h2>📋 How It Works</h2>
          <p>
            When creating a template, you can use placeholders that will be automatically replaced
            with customer information when generating a document. Simply include the placeholder
            text in your template content, and it will be replaced with the actual customer data
            when you generate a document for that customer.
          </p>
        </div>

        <div className="placeholders-section">
          <h2>Available Placeholders</h2>
          <div className="info-box info-note">
            <p>
              <strong>Important:</strong> All placeholders must use <strong>double curly braces</strong> (<code>{'{{'}</code> and <code>{'}}'}</code>). 
              Single curly braces will be automatically converted, but it's recommended to use double braces directly in your templates.
            </p>
          </div>

          {/* Customer Information */}
          <div className="placeholder-category">
            <h3>Customer Information</h3>
            <div className="placeholders-table-container">
              <table className="placeholders-table">
                <thead>
                  <tr>
                    <th>Placeholder</th>
                    <th>Description</th>
                    <th>Example Value</th>
                  </tr>
                </thead>
                <tbody>
                  {customerPlaceholders.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <code className="placeholder-code">{item.placeholder}</code>
                      </td>
                      <td>{item.description}</td>
                      <td className="example-value">{item.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* First Director (Backward Compatibility) */}
          <div className="placeholder-category">
            <h3>First Director (Simple Placeholders)</h3>
            <p className="category-description">These placeholders return information for the first director. Use these for simple cases.</p>
            <div className="placeholders-table-container">
              <table className="placeholders-table">
                <thead>
                  <tr>
                    <th>Placeholder</th>
                    <th>Description</th>
                    <th>Example Value</th>
                  </tr>
                </thead>
                <tbody>
                  {firstDirectorPlaceholders.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <code className="placeholder-code">{item.placeholder}</code>
                      </td>
                      <td>{item.description}</td>
                      <td className="example-value">{item.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Indexed Directors */}
          <div className="placeholder-category">
            <h3>Indexed Director Placeholders (0-9)</h3>
            <p className="category-description">Access specific directors by index. Supports up to 10 directors (indices 0-9).</p>
            <div className="placeholders-table-container">
              <table className="placeholders-table">
                <thead>
                  <tr>
                    <th>Placeholder</th>
                    <th>Description</th>
                    <th>Example Value</th>
                  </tr>
                </thead>
                <tbody>
                  {indexedDirectorPlaceholders.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <code className="placeholder-code">{item.placeholder}</code>
                      </td>
                      <td>{item.description}</td>
                      <td className="example-value">{item.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Images */}
          <div className="placeholder-category">
            <h3>Image Placeholders</h3>
            <p className="category-description">Insert customer company logos into your documents.</p>
            <div className="placeholders-table-container">
              <table className="placeholders-table">
                <thead>
                  <tr>
                    <th>Placeholder</th>
                    <th>Description</th>
                    <th>Example Value</th>
                  </tr>
                </thead>
                <tbody>
                  {imagePlaceholders.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <code className="placeholder-code">{item.placeholder}</code>
                      </td>
                      <td>{item.description}</td>
                      <td className="example-value">{item.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="example-section">
          <h2>Example Template</h2>
          <p>Here's an example of how to use placeholders in your template:</p>
          <div className="code-block">
            <pre>{exampleTemplate}</pre>
          </div>
        </div>

        <div className="logo-section">
          <h2>Adding Company Logo</h2>
          <p>
            You can insert the customer's company logo anywhere in your template using one of these placeholders:
          </p>
          
          <div className="logo-options">
            <div className="option-card">
              <h3>Logo Placeholder</h3>
              <p>Use the logo placeholder with double curly braces:</p>
              <div className="code-block">
                <pre>{`{{logo}}`}</pre>
              </div>
              <p className="help-text">
                This will insert the customer's logo image at the placeholder location. 
                The logo maintains its aspect ratio and is sized to 3 inches width.
              </p>
            </div>

            <div className="option-card">
              <h3>Header Image Placeholder</h3>
              <p>Use the headerImage placeholder for fixed-size header logos:</p>
              <div className="code-block">
                <pre>{`{{headerImage}}`}</pre>
              </div>
              <p className="help-text">
                This inserts the logo as a header image with fixed dimensions (3x1 inches). 
                Perfect for document headers.
              </p>
            </div>
          </div>

          <div className="logo-notes">
            <h3>Logo Placement Tips:</h3>
            <ul>
              <li>The logo will be inserted exactly where you place the placeholder in your template</li>
              <li>If you place <code>{'{{logo}}'}</code> in a centered paragraph, the logo will be centered</li>
              <li>If you place <code>{'{{logo}}'}</code> in a right-aligned paragraph, the logo will be right-aligned</li>
              <li>The <code>{'{{logo}}'}</code> placeholder maintains aspect ratio (3 inches width)</li>
              <li>The <code>{'{{headerImage}}'}</code> placeholder uses fixed size (3x1 inches)</li>
              <li>If a customer doesn't have a logo, the placeholder will be removed (no image inserted)</li>
              <li>Logos work in document body, headers, footers, and table cells</li>
              <li>For headers/footers, place the placeholder where you want the logo to appear (left, center, or right)</li>
              <li><strong>Always use double curly braces:</strong> <code>{'{{logo}}'}</code> and <code>{'{{headerImage}}'}</code></li>
            </ul>
          </div>
        </div>

        <div className="directors-section">
          <h2>Handling Multiple Directors</h2>
          <p>
            When a customer has multiple directors, you have several options:
          </p>
          
          <div className="directors-options">
            <div className="option-card">
              <h3>Option 1: First Director (Simple)</h3>
              <p>Use the simple placeholders to get the first director:</p>
              <div className="code-block">
                <pre>{`{{director_name}}
{{director_email}}
{{director_phone}}`}</pre>
              </div>
            </div>

            <div className="option-card">
              <h3>Option 2: Indexed Placeholders</h3>
              <p>Access specific directors by index (0-based, supports up to 10 directors):</p>
              <div className="code-block">
                <pre>{`{{director_0_name}} - First director
{{director_1_name}} - Second director
{{director_2_name}} - Third director
{{director_3_name}} - Fourth director
...up to {{director_9_name}} - Tenth director

Same pattern for email and phone:
{{director_0_email}}, {{director_0_phone}}
{{director_1_email}}, {{director_1_phone}}
...and so on`}</pre>
              </div>
            </div>

            <div className="option-card">
              <h3>Option 3: Loop Through All Directors</h3>
              <p>Use Jinja2 loop syntax to iterate through all directors:</p>
              <div className="code-block">
                <pre>{loopExampleTemplate}</pre>
              </div>
              <p className="help-text">
                This will create a section for each director automatically.
              </p>
            </div>
          </div>
        </div>

        <div className="usage-section">
          <h2>Usage Instructions</h2>
          <ol className="instructions-list">
            <li>
              <strong>Create a Template:</strong> Go to the Templates page and create a new template
              with your document content.
            </li>
            <li>
              <strong>Add Placeholders:</strong> In your template content, use the placeholders
              listed above wherever you want customer information to appear.
            </li>
            <li>
              <strong>Generate Document:</strong> When you generate a document for a customer,
              all placeholders will be automatically replaced with that customer's information.
            </li>
            <li>
              <strong>Download DOCX:</strong> The generated document will be automatically
              downloaded as a DOCX file with all placeholders filled in.
            </li>
          </ol>
        </div>

        <div className="notes-section">
          <h2>Important Notes</h2>
          <ul className="notes-list">
            <li>
              <strong>Double Curly Braces Required:</strong> All placeholders must use double curly braces (<code>{'{{'}</code> and <code>{'}}'}</code>). 
              For example: <code>{'{{company_name}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{director_0_name}}'}</code>
            </li>
            <li>
              Placeholders are case-sensitive. Use the exact format shown (e.g.,{' '}
              <code>{'{{company_name}}'}</code>, not <code>{'{{Company_Name}}'}</code>).
            </li>
            <li>
              If a customer doesn't have a value for a placeholder (e.g., no email), it will be
              replaced with an empty string.
            </li>
            <li>
              <strong>Single Director:</strong> Use <code>{'{{director_name}}'}</code>, <code>{'{{director_email}}'}</code>, <code>{'{{director_phone}}'}</code> 
              to get the first director's information.
            </li>
            <li>
              <strong>Multiple Directors:</strong> Use indexed placeholders like <code>{'{{director_0_name}}'}</code>, <code>{'{{director_1_name}}'}</code>, 
              <code>{'{{director_2_name}}'}</code>, etc. (supports up to 10 directors, indices 0-9), or use Jinja2 loop syntax <code>{'{% for director in directors %}'}</code> to iterate through all directors.
            </li>
            <li>
              <strong>Loop Syntax:</strong> Jinja2 loops allow you to create dynamic sections for each director. 
              Use <code>{'{{ director.name }}'}</code>, <code>{'{{ director.email }}'}</code>, <code>{'{{ director.phone }}'}</code> inside the loop.
            </li>
            <li>
              <strong>Company Logo:</strong> Use <code>{'{{logo}}'}</code> for aspect-ratio maintained logo (3 inches width) or 
              <code>{'{{headerImage}}'}</code> for fixed-size header logo (3x1 inches). 
              The logo will be automatically sized and placed at the placeholder location. If no logo exists, the placeholder will be removed.
            </li>
            <li>
              <strong>All Director Fields:</strong> For each director index (0-9), you can access <code>{'{{director_X_name}}'}</code>, 
              <code>{'{{director_X_email}}'}</code>, and <code>{'{{director_X_phone}}'}</code> where X is the index (0-9).
            </li>
            <li>
              Placeholders can be used multiple times in the same template.
            </li>
            <li>
              The generated document will be saved in the system and linked to the customer.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PlaceholderMapping;



