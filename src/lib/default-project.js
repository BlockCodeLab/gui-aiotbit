export async function createDefaultProject() {
  return {
    assets: [],
    files: [
      {
        id: `_${Date.now().toString(36)}`,
        type: 'text/x-python',
        xml: '<xml xmlns="http://www.w3.org/1999/xhtml"><variables></variables><block type="event_whenstart" x="100" y="100"></block></xml>',
      },
    ],
  };
}
