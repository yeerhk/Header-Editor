document.addEventListener('DOMContentLoaded', () => {
  const urlFilter = document.getElementById('urlFilter');
  const actionType = document.getElementById('actionType');
  const headerConfig = document.getElementById('headerConfig');
  const redirectConfig = document.getElementById('redirectConfig');
  const headerName = document.getElementById('headerName');
  const headerValue = document.getElementById('headerValue');
  const redirectUrl = document.getElementById('redirectUrl');
  const saveBtn = document.getElementById('saveBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const status = document.getElementById('status');
  const ruleList = document.getElementById('ruleList');
  const formTitle = document.getElementById('formTitle');

  // 全局变量：记录当前正在编辑的规则 ID
  let editingRuleId = null;

  renderRules();

  // 监听动作切换
  actionType.addEventListener('change', (e) => {
    if (e.target.value === 'modifyHeaders') {
      headerConfig.classList.remove('hidden');
      redirectConfig.classList.add('hidden');
    } else {
      headerConfig.classList.add('hidden');
      redirectConfig.classList.remove('hidden');
    }
  });

  // 退出编辑模式，清空表单
  function resetForm() {
    editingRuleId = null;
    formTitle.innerText = '➕ 添加新规则';
    saveBtn.innerText = '💾 保存新规则';
    saveBtn.style.background = '#0078d4';
    cancelBtn.classList.add('hidden');
    
    urlFilter.value = '';
    headerValue.value = '';
    redirectUrl.value = '';
    actionType.value = 'modifyHeaders';
    actionType.dispatchEvent(new Event('change'));
  }

  // 点击取消按钮
  cancelBtn.addEventListener('click', resetForm);

  // 点击保存/更新规则
  saveBtn.addEventListener('click', async () => {
    const config = {
      urlFilter: urlFilter.value.trim(),
      actionType: actionType.value,
      headerName: headerName.value.trim(),
      headerValue: headerValue.value.trim(),
      redirectUrl: redirectUrl.value.trim()
    };

    if (!config.urlFilter) { showMessage('❌ 网址不能为空', 'red'); return; }

    let action = {};
    if (config.actionType === 'modifyHeaders') {
      if (!config.headerValue) { showMessage('❌ Header内容不能为空', 'red'); return; }
      action = {
        type: "modifyHeaders",
        requestHeaders: [{ header: config.headerName, operation: "set", value: config.headerValue }]
      };
    } else {
      if (!config.redirectUrl) { showMessage('❌ 目标网址不能为空', 'red'); return; }
      action = {
        type: "redirect",
        redirect: { url: config.redirectUrl }
      };
    }

    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    
    // 如果是编辑模式，保持原来的 ID；如果是新建，生成一个新 ID
    const targetId = editingRuleId !== null 
                     ? editingRuleId 
                     : (existingRules.length > 0 ? Math.max(...existingRules.map(r => r.id)) + 1 : 1);

    const newRule = {
      id: targetId,
      priority: 1,
      action: action,
      condition: {
        urlFilter: config.urlFilter,
        resourceTypes: ["main_frame", "sub_frame", "stylesheet", "script", "image", "font", "object", "xmlhttprequest", "ping", "csp_report", "media", "websocket", "other"]
      }
    };

    // 如果是更新规则，需要把旧的删掉同时插入新的；如果是新建，只需要插入
    const removeIds = editingRuleId !== null ? [editingRuleId] : [];

    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: removeIds,
      addRules: [newRule]
    });

    showMessage(editingRuleId !== null ? '✅ 规则已更新！' : '✅ 规则已生效！', 'green');
    
    resetForm();
    renderRules();
  });

  // 渲染规则列表
  async function renderRules() {
    ruleList.innerHTML = '加载中...';
    const rules = await chrome.declarativeNetRequest.getDynamicRules();
    
    if (rules.length === 0) {
      ruleList.innerHTML = '<span style="color:#999; font-size: 12px;">暂无生效规则</span>';
      return;
    }

    ruleList.innerHTML = '';
    rules.forEach(rule => {
      const div = document.createElement('div');
      div.className = 'rule-item';
      
      let detailHtml = '';
      if (rule.action.type === 'modifyHeaders') {
        const h = rule.action.requestHeaders[0];
        const maskedValue = h.value.length > 15 ? h.value.substring(0, 15) + '******' : '******';
        detailHtml = `<strong>[加请求头]</strong><br>拦截: ${rule.condition.urlFilter}<br>注入: ${h.header} = ${maskedValue}`;
      } else {
        detailHtml = `<strong>[重定向]</strong><br>拦截: ${rule.condition.urlFilter}<br>跳转至: ${rule.action.redirect.url}`;
      }

      div.innerHTML = `
        ${detailHtml}
        <div class="btn-group">
          <button class="edit-btn" data-id="${rule.id}">修改</button>
          <button class="delete-btn" data-id="${rule.id}">删除</button>
        </div>
      `;
      ruleList.appendChild(div);
    });

    // 绑定删除按钮事件
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const idToRemove = parseInt(e.target.getAttribute('data-id'));
        await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [idToRemove] });
        if(editingRuleId === idToRemove) resetForm(); // 如果删的是正在编辑的规则，重置表单
        renderRules();
      });
    });

    // 绑定修改按钮事件
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const idToEdit = parseInt(e.target.getAttribute('data-id'));
        const allRules = await chrome.declarativeNetRequest.getDynamicRules();
        const ruleData = allRules.find(r => r.id === idToEdit);
        if(!ruleData) return;

        // 把数据填回表单
        editingRuleId = idToEdit;
        formTitle.innerText = '✏️ 修改规则';
        saveBtn.innerText = '🔄 更新规则';
        saveBtn.style.background = '#107c41'; // 变绿提示是更新
        cancelBtn.classList.remove('hidden');
        
        urlFilter.value = ruleData.condition.urlFilter || '';
        
        if (ruleData.action.type === 'modifyHeaders') {
          actionType.value = 'modifyHeaders';
          headerName.value = ruleData.action.requestHeaders[0].header;
          // 注意：因为 Token 是密码框，提取出来后为了安全，建议让用户重新粘贴一遍
          // 如果你想直接回显旧的密码，取消下面这行的注释
          headerValue.value = ruleData.action.requestHeaders[0].value; 
        } else {
          actionType.value = 'redirect';
          redirectUrl.value = ruleData.action.redirect.url;
        }
        
        actionType.dispatchEvent(new Event('change')); // 触发 UI 切换
        window.scrollTo(0, 0); // 滚动到顶部
      });
    });
  }

  function showMessage(text, color) {
    status.innerText = text;
    status.style.color = color;
    setTimeout(() => status.innerText = '', 2000);
  }
});