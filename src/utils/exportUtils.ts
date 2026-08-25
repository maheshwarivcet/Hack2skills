import { PartyPlan, ShoppingItem } from '../types';

export function getStoreSearchUrl(
  item: ShoppingItem,
  storeType: 'cymbalmart' | 'amazon' | 'target' | 'walmart' | 'instacart' | 'google'
): string {
  const query = encodeURIComponent(item.searchQuery || item.name);
  switch (storeType) {
    case 'cymbalmart':
      return `https://www.google.com/search?q=CymbalMart+${query}`;
    case 'amazon':
      return `https://www.amazon.com/s?k=${query}`;
    case 'target':
      return `https://www.target.com/s?searchTerm=${query}`;
    case 'walmart':
      return `https://www.walmart.com/search?q=${query}`;
    case 'instacart':
      return `https://www.instacart.com/store/search/${query}`;
    case 'google':
    default:
      return `https://www.google.com/search?tbm=shop&q=${query}`;
  }
}

export function generateTextChecklist(plan: PartyPlan): string {
  let text = `🛒 CYMBALMART PARTY SHOPPING LIST: ${plan.title.toUpperCase()}\n`;
  text += `📅 Guests: ${plan.guestCount} (${plan.adultsCount} Adults, ${plan.kidsCount} Kids) | Target Budget: $${plan.budget}\n`;
  text += `🎨 Theme: ${plan.theme}\n`;
  text += `--------------------------------------------------------\n\n`;

  const categories = Array.from(new Set(plan.items.map((i) => i.category)));

  categories.forEach((cat) => {
    const catItems = plan.items.filter((i) => i.category === cat);
    if (catItems.length === 0) return;

    text += `📦 ${cat.toUpperCase()}\n`;
    catItems.forEach((item) => {
      const check = item.purchased ? '[✓]' : '[ ]';
      const price = item.actualPrice !== undefined ? `$${item.actualPrice}` : `$${item.estimatedPrice} (est)`;
      const brand = item.isCymbalBrand ? ` [${item.brandName || 'Cymbal Value'}]` : '';
      const aisle = item.aisle ? ` · ${item.aisle}` : '';
      text += `  ${check} ${item.name}${brand} — Qty: ${item.quantity} ${item.unit} | ${price}${aisle}\n`;
      if (item.portionRationale) {
        text += `      ↳ Portion: ${item.portionRationale}\n`;
      }
    });
    text += `\n`;
  });

  if (plan.signatureDrink?.name) {
    text += `🍹 SIGNATURE DRINK: ${plan.signatureDrink.name}\n`;
    text += `Ingredients:\n${plan.signatureDrink.ingredients.map((ing) => `  - ${ing}`).join('\n')}\n`;
    text += `Instructions: ${plan.signatureDrink.instructions}\n\n`;
  }

  const totalSpent = plan.items
    .filter((i) => i.purchased)
    .reduce((sum, i) => sum + (i.actualPrice ?? i.estimatedPrice), 0);
  const totalEst = plan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);

  text += `--------------------------------------------------------\n`;
  text += `💰 Estimated Total: $${totalEst.toFixed(2)} | In Cart: $${totalSpent.toFixed(2)} / $${plan.budget} Budget\n`;
  text += `Generated with CymbalMart Party Planner Shopping Agent`;

  return text;
}

export function exportToCSV(plan: PartyPlan): void {
  const headers = [
    'Aisle',
    'Category',
    'Item Name',
    'Brand / Cymbal Label',
    'Quantity',
    'Unit',
    'Estimated Price ($)',
    'Actual Price ($)',
    'Member Savings ($)',
    'Purchased',
    'Store Location',
    'Priority',
    'Dietary Tags',
    'Prep Shortcut',
    'Portion Rationale',
  ];

  const rows = plan.items.map((item) => [
    `"${item.aisle || 'General Grocery'}"`,
    `"${item.category}"`,
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.brandName || (item.isCymbalBrand ? 'Cymbal Brand' : 'Standard')}"`,
    item.quantity,
    `"${item.unit}"`,
    item.estimatedPrice,
    item.actualPrice !== undefined ? item.actualPrice : '',
    item.memberSavings || 0,
    item.purchased ? 'YES' : 'NO',
    `"${item.store}"`,
    `"${item.priority}"`,
    `"${(item.dietaryTags || []).join(', ')}"`,
    `"${item.prepShortcut || ''}"`,
    `"${(item.portionRationale || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${plan.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_cymbalmart_list.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printShoppingList(plan: PartyPlan): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const categories = Array.from(new Set(plan.items.map((i) => i.category)));
  const totalEst = plan.items.reduce((sum, i) => sum + i.estimatedPrice, 0);
  const purchasedCount = plan.items.filter((i) => i.purchased).length;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${plan.title} - CymbalMart Aisle Shopping Guide</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 28px; color: #0f172a; line-height: 1.4; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 16px; }
          h1 { margin: 0 0 4px 0; font-size: 22px; color: #0f172a; }
          .meta { font-size: 13px; color: #475569; }
          .badge { display: inline-block; background: #ffe4e6; color: #e11d48; font-weight: 700; font-size: 11px; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; margin-bottom: 6px; }
          .category-title { font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #0f172a; margin-top: 18px; margin-bottom: 6px; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 12px; }
          th { text-align: left; padding: 6px 8px; background: #f8fafc; border-bottom: 1px solid #cbd5e1; font-weight: 600; }
          td { padding: 6px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
          .check-box { width: 15px; height: 15px; border: 1.5px solid #64748b; display: inline-block; border-radius: 3px; }
          .checked { background: #10b981; border-color: #10b981; }
          .aisle-pill { font-size: 11px; font-weight: 600; background: #f1f5f9; color: #334155; padding: 2px 6px; border-radius: 4px; }
          .brand-pill { font-size: 10px; font-weight: 700; background: #fee2e2; color: #be123c; padding: 2px 5px; border-radius: 3px; }
          .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-top: 20px; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="badge">CymbalMart Party Shopping Route</div>
        <div class="header">
          <div>
            <h1>${plan.title}</h1>
            <div class="meta">
              <strong>Guests:</strong> ${plan.guestCount} (${plan.adultsCount} Adults, ${plan.kidsCount} Kids) &nbsp;|&nbsp; 
              <strong>Theme:</strong> ${plan.theme} &nbsp;|&nbsp; 
              <strong>Budget:</strong> $${plan.budget}
            </div>
          </div>
          <div style="text-align: right; font-size: 13px;">
            <div>Items in Cart: <strong>${purchasedCount}/${plan.items.length}</strong></div>
            <div>Est. Total: <strong>$${totalEst.toFixed(2)}</strong></div>
          </div>
        </div>

        ${categories
          .map((cat) => {
            const catItems = plan.items.filter((i) => i.category === cat);
            if (catItems.length === 0) return '';
            return `
              <div class="category-title">${cat} (${catItems.length} items)</div>
              <table>
                <thead>
                  <tr>
                    <th style="width: 28px;"></th>
                    <th>Item & Portion Rationale</th>
                    <th style="width: 140px;">CymbalMart Aisle</th>
                    <th style="width: 90px;">Quantity</th>
                    <th style="width: 80px;">Est. Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${catItems
                    .map(
                      (item) => `
                    <tr>
                      <td style="text-align: center;"><span class="check-box ${item.purchased ? 'checked' : ''}"></span></td>
                      <td>
                        <strong>${item.name}</strong>
                        ${item.isCymbalBrand ? `<span class="brand-pill">${item.brandName || 'Cymbal'}</span>` : ''}
                        ${item.portionRationale ? `<div style="font-size: 11px; color: #64748b;">${item.portionRationale}</div>` : ''}
                      </td>
                      <td><span class="aisle-pill">${item.aisle || 'Grocery'}</span></td>
                      <td>${item.quantity} ${item.unit}</td>
                      <td>$${item.estimatedPrice.toFixed(2)}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            `;
          })
          .join('')}

        <div class="summary-card">
          <div style="font-weight: 700; font-size: 13px; margin-bottom: 4px;">Party Host Quick Guide</div>
          ${
            plan.signatureDrink?.name
              ? `<div style="font-size: 12px;"><strong>🍹 Signature Drink:</strong> ${plan.signatureDrink.name} (${plan.signatureDrink.ingredients.join(', ')})</div>`
              : ''
          }
          <div style="margin-top: 6px; font-size: 12px; color: #475569;">
            💡 <strong>Cymbal Club Tip:</strong> Scan your digital host pass at checkout or curbside pickup bay to receive automatic store brand member discounts.
          </div>
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
