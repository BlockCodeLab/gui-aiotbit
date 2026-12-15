import aiotbitPyUri from './aiotbit.py';

// 默认项目：内置 aiotbit 运行时库（部署到设备 /lib/aiotbit.py），
// 积木生成的代码只需 import aiotbit 并调用简单接口。
export async function createDefaultProject() {
  // 资源内容需为字符串（项目会经过 JSON 序列化），故读取 py 源码文本
  const content = await fetch(aiotbitPyUri).then((res) => res.text());

  return {
    assets: [
      {
        id: 'lib/aiotbit.py',
        type: 'text/x-python',
        name: 'aiotbit.py',
        content,
      },
    ],
    files: [
      {
        id: `_${Date.now().toString(36)}`,
        type: 'text/x-python',
        xml: '<xml xmlns="http://www.w3.org/1999/xhtml"><variables></variables><block type="event_whenstart" x="100" y="100"></block></xml>',
      },
    ],
  };
}
