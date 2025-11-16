// 应用主类
class CategoryApp {
    constructor() {
        this.categories = [];
        this.currentItems = [];
        this.history = [];
        this.editingCategoryIndex = null;

        this.init();
    }

    init() {
        this.loadData();
        this.initDefaultCategories();
        this.bindEvents();
        this.renderCategories();
        this.renderCurrentItems();
        this.renderHistory();
    }

    // 加载本地数据
    loadData() {
        const categoriesData = localStorage.getItem('categories');
        const historyData = localStorage.getItem('history');

        if (categoriesData) {
            this.categories = JSON.parse(categoriesData);
        }

        if (historyData) {
            this.history = JSON.parse(historyData);
        }
    }

    // 保存数据
    saveCategories() {
        localStorage.setItem('categories', JSON.stringify(this.categories));
    }

    saveHistory() {
        localStorage.setItem('history', JSON.stringify(this.history));
    }

    // 初始化默认分类
    initDefaultCategories() {
        if (this.categories.length === 0) {
            this.categories = [
                { name: '茄子类', items: ['长茄子', '圆茄子', '紫茄子'] },
                { name: '番薯类', items: ['土豆', '地瓜', '蜜薯', '红薯'] },
                { name: '长瓜类', items: ['黄瓜', '丝瓜', '冬瓜'] }
            ];
            this.saveCategories();
        }
    }

    // 绑定事件
    bindEvents() {
        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // 添加单个商品
        document.getElementById('add-item-btn').addEventListener('click', () => this.addItem());

        // 回车快速添加
        document.getElementById('item-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') document.getElementById('item-quantity').focus();
        });

        document.getElementById('item-quantity').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addItem();
        });

        // 批量添加商品
        document.getElementById('batch-add-btn').addEventListener('click', () => this.batchAddItems());

        // 清空商品
        document.getElementById('clear-items-btn').addEventListener('click', () => this.clearItems());

        // 计算汇总
        document.getElementById('calculate-btn').addEventListener('click', () => this.calculate());

        // 保存记录
        document.getElementById('save-result-btn').addEventListener('click', () => this.saveResult());

        // 新增分类
        document.getElementById('add-category-btn').addEventListener('click', () => this.openCategoryModal());

        // 保存分类
        document.getElementById('save-category-btn').addEventListener('click', () => this.saveCategory());

        // 关闭弹窗
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(el => {
            el.addEventListener('click', () => this.closeCategoryModal());
        });

        // 点击弹窗背景关闭
        document.getElementById('category-modal').addEventListener('click', (e) => {
            if (e.target.id === 'category-modal') {
                this.closeCategoryModal();
            }
        });

        // 清空历史
        document.getElementById('clear-history-btn').addEventListener('click', () => this.clearHistory());
    }

    // 切换标签
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }

    // 添加单个商品
    addItem() {
        const nameInput = document.getElementById('item-name');
        const qtyInput = document.getElementById('item-quantity');

        const name = nameInput.value.trim();
        const qtyStr = qtyInput.value.trim();

        if (!name || !qtyStr) {
            alert('请输入商品名称和数量');
            return;
        }

        // 解析数量
        const quantities = this.parseQuantities(qtyStr);
        if (quantities.length === 0) {
            alert('数量格式不正确，请使用数字，多个数量用+连接');
            return;
        }

        this.currentItems.push({ name, quantities });

        nameInput.value = '';
        qtyInput.value = '';
        nameInput.focus();

        this.renderCurrentItems();
    }

    // 批量添加商品
    batchAddItems() {
        const textarea = document.getElementById('batch-input');
        const lines = textarea.value.split('\n').filter(line => line.trim());

        if (lines.length === 0) {
            alert('请输入商品信息');
            return;
        }

        let addedCount = 0;
        lines.forEach(line => {
            const parts = line.trim().split(/\s+/);
            if (parts.length >= 2) {
                const name = parts[0];
                const qtyStr = parts.slice(1).join('');
                const quantities = this.parseQuantities(qtyStr);

                if (quantities.length > 0) {
                    this.currentItems.push({ name, quantities });
                    addedCount++;
                }
            }
        });

        if (addedCount > 0) {
            textarea.value = '';
            this.renderCurrentItems();
            alert(`成功添加 ${addedCount} 个商品`);
        } else {
            alert('没有解析到有效的商品信息');
        }
    }

    // 解析数量字符串
    parseQuantities(qtyStr) {
        const parts = qtyStr.split('+');
        const quantities = [];

        for (let part of parts) {
            part = part.replace(/[^\d.]/g, ''); // 移除非数字和小数点
            const num = parseFloat(part);
            if (!isNaN(num) && num > 0) {
                quantities.push(num);
            }
        }

        return quantities;
    }

    // 删除商品
    deleteItem(index) {
        this.currentItems.splice(index, 1);
        this.renderCurrentItems();
    }

    // 清空商品
    clearItems() {
        if (this.currentItems.length === 0) return;

        if (confirm('确定要清空所有商品吗？')) {
            this.currentItems = [];
            this.renderCurrentItems();
            document.getElementById('result-section').style.display = 'none';
        }
    }

    // 渲染当前商品列表
    renderCurrentItems() {
        const listEl = document.getElementById('items-list');

        if (this.currentItems.length === 0) {
            listEl.innerHTML = '<div class="empty-list">暂无商品，请添加</div>';
            return;
        }

        listEl.innerHTML = this.currentItems.map((item, index) => `
            <div class="item-entry">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-qty">${item.quantities.join(' + ')}</div>
                </div>
                <button class="delete-item" onclick="app.deleteItem(${index})">删除</button>
            </div>
        `).join('');
    }

    // 计算分类汇总
    calculate() {
        if (this.currentItems.length === 0) {
            alert('请先添加商品');
            return;
        }

        const categorizedItems = {};
        const uncategorized = [];

        // 分类商品
        this.currentItems.forEach(item => {
            let found = false;

            for (let category of this.categories) {
                if (category.items.includes(item.name)) {
                    if (!categorizedItems[category.name]) {
                        categorizedItems[category.name] = [];
                    }

                    // 查找是否已存在同名商品
                    const existingItem = categorizedItems[category.name].find(i => i.name === item.name);
                    if (existingItem) {
                        // 合并数量
                        existingItem.quantities = existingItem.quantities.concat(item.quantities);
                    } else {
                        // 添加新商品
                        categorizedItems[category.name].push({
                            name: item.name,
                            quantities: [...item.quantities]
                        });
                    }

                    found = true;
                    break;
                }
            }

            if (!found) {
                // 查找未分类中是否已存在同名商品
                const existingItem = uncategorized.find(i => i.name === item.name);
                if (existingItem) {
                    // 合并数量
                    existingItem.quantities = existingItem.quantities.concat(item.quantities);
                } else {
                    // 添加新商品
                    uncategorized.push({
                        name: item.name,
                        quantities: [...item.quantities]
                    });
                }
            }
        });

        // 渲染结果
        this.renderResult(categorizedItems, uncategorized);

        // 显示结果区域
        document.getElementById('result-section').style.display = 'block';

        // 滚动到结果区域
        setTimeout(() => {
            document.getElementById('result-section').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    // 渲染结果
    renderResult(categorizedItems, uncategorized) {
        const resultEl = document.getElementById('result-content');
        let html = '';

        // 渲染已分类的商品
        for (let categoryName in categorizedItems) {
            const items = categorizedItems[categoryName];

            html += `
                <div class="category-result">
                    <div class="category-header">${categoryName}</div>
                    <div class="category-items">
            `;

            items.forEach(item => {
                const total = item.quantities.reduce((sum, qty) => sum + qty, 0);
                const process = item.quantities.join(' + ');

                html += `
                    <div class="item-detail">
                        <div class="item-title">${item.name}</div>
                        <div class="item-calc">计算过程: ${process}</div>
                        <div class="item-total">合计: ${total} 斤</div>
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        }

        // 渲染未分类的商品
        if (uncategorized.length > 0) {
            html += `
                <div class="category-result uncategorized">
                    <div class="category-header">未分类商品</div>
                    <div class="category-items">
            `;

            uncategorized.forEach(item => {
                const total = item.quantities.reduce((sum, qty) => sum + qty, 0);
                const process = item.quantities.join(' + ');

                html += `
                    <div class="item-detail">
                        <div class="item-title">${item.name}</div>
                        <div class="item-calc">计算过程: ${process}</div>
                        <div class="item-total">合计: ${total} 斤</div>
                    </div>
                `;
            });

            html += `
                    </div>
                </div>
            `;
        }

        resultEl.innerHTML = html;
    }

    // 保存结果到历史
    saveResult() {
        const resultContent = document.getElementById('result-content').innerHTML;

        if (!resultContent) {
            alert('没有可保存的结果');
            return;
        }

        const record = {
            time: new Date().toLocaleString('zh-CN'),
            items: JSON.parse(JSON.stringify(this.currentItems)),
            result: resultContent
        };

        this.history.unshift(record);

        // 限制历史记录数量
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }

        this.saveHistory();
        this.renderHistory();

        alert('已保存到历史记录');
    }

    // 渲染历史记录
    renderHistory() {
        const listEl = document.getElementById('history-list');

        if (this.history.length === 0) {
            listEl.innerHTML = '<div class="empty-list">暂无历史记录</div>';
            return;
        }

        listEl.innerHTML = this.history.map((record, index) => `
            <div class="history-item">
                <div class="history-item-header">
                    <span class="history-item-time">${record.time}</span>
                    <button class="btn btn-danger btn-small" onclick="app.deleteHistory(${index})">删除</button>
                </div>
                <div class="history-item-body">
                    ${record.result}
                </div>
            </div>
        `).join('');
    }

    // 删除历史记录
    deleteHistory(index) {
        if (confirm('确定要删除这条记录吗？')) {
            this.history.splice(index, 1);
            this.saveHistory();
            this.renderHistory();
        }
    }

    // 清空历史
    clearHistory() {
        if (this.history.length === 0) return;

        if (confirm('确定要清空所有历史记录吗？')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
        }
    }

    // 打开分类编辑弹窗
    openCategoryModal(index = null) {
        const modal = document.getElementById('category-modal');
        const titleEl = document.getElementById('modal-title');
        const nameInput = document.getElementById('category-name');
        const itemsInput = document.getElementById('category-items');

        this.editingCategoryIndex = index;

        if (index !== null) {
            // 编辑模式
            titleEl.textContent = '编辑分类';
            const category = this.categories[index];
            nameInput.value = category.name;
            itemsInput.value = category.items.join(',');
        } else {
            // 新增模式
            titleEl.textContent = '新增分类';
            nameInput.value = '';
            itemsInput.value = '';
        }

        modal.classList.add('active');
        nameInput.focus();
    }

    // 关闭分类弹窗
    closeCategoryModal() {
        const modal = document.getElementById('category-modal');
        modal.classList.remove('active');
        this.editingCategoryIndex = null;
    }

    // 保存分类
    saveCategory() {
        const nameInput = document.getElementById('category-name');
        const itemsInput = document.getElementById('category-items');

        const name = nameInput.value.trim();
        const itemsStr = itemsInput.value.trim();

        if (!name) {
            alert('请输入分类名称');
            return;
        }

        if (!itemsStr) {
            alert('请输入商品列表');
            return;
        }

        const items = itemsStr.split(/[,，]/).map(item => item.trim()).filter(item => item);

        if (items.length === 0) {
            alert('请至少输入一个商品');
            return;
        }

        const category = { name, items };

        if (this.editingCategoryIndex !== null) {
            // 编辑
            this.categories[this.editingCategoryIndex] = category;
        } else {
            // 新增
            this.categories.push(category);
        }

        this.saveCategories();
        this.renderCategories();
        this.closeCategoryModal();
    }

    // 渲染分类列表
    renderCategories() {
        const listEl = document.getElementById('category-list');

        if (this.categories.length === 0) {
            listEl.innerHTML = '<div class="empty-list">暂无分类，请添加</div>';
            return;
        }

        listEl.innerHTML = this.categories.map((category, index) => `
            <div class="category-item">
                <div class="category-item-header">
                    <span class="category-item-name">${category.name}</span>
                    <div class="category-item-actions">
                        <button class="btn btn-secondary" onclick="app.openCategoryModal(${index})">编辑</button>
                        <button class="btn btn-danger" onclick="app.deleteCategory(${index})">删除</button>
                    </div>
                </div>
                <div class="category-item-body">
                    <div class="category-item-tags">
                        ${category.items.map(item => `<span class="tag">${item}</span>`).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 删除分类
    deleteCategory(index) {
        if (confirm(`确定要删除"${this.categories[index].name}"分类吗？`)) {
            this.categories.splice(index, 1);
            this.saveCategories();
            this.renderCategories();
        }
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CategoryApp();

    // 注册 Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(err => {
            console.log('Service Worker 注册失败:', err);
        });
    }
});
