interface HtmlOps {
    insert: {
        after: string
        content: string
    }[]
    replace: {
        target: string
        content: string
    }[]
    delete: string[]
}

interface LlmOps {
    html: HtmlOps
}

export function updateHtml(html: string, ops: LlmOps): string {
    let updatedHtml = html;

    // ====== REPLACE
    for (const replaceOp of ops.html.replace || []) {
        updatedHtml = updatedHtml.replace(replaceOp.target, replaceOp.content);
    }

    // ====== DELETE
    for (const deleteHtml of ops.html.delete || []) {
        updatedHtml = updatedHtml.replace(deleteHtml, '');
    }

    // ====== INSERT
    for (const insertOp of ops.html.insert || []) {
        updatedHtml = updatedHtml.replace(
            insertOp.after,
            insertOp.after + insertOp.content
        );
    }

    return updatedHtml;
}


// export function updateHtml(html: string, ops: LlmOps): string {
//     const dom = new JSDOM(html)
//     const doc = dom.window.document

//     function findElementByOuterHTML(targetHtml: string): Element | null {
//         const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT)
//         let node: Node | null
//         while (node = walker.nextNode()) {
//             const el = node as Element
//             if (el.outerHTML.trim() === targetHtml.trim()) {
//                 return el
//             }
//         }
//         return null
//     }

//     // ====== REPLACE
//     for (const replaceOp of ops.html.replace) {
//         const el = findElementByOuterHTML(replaceOp.target)
//         if (el) {
//             const tempDom = new JSDOM(replaceOp.content)
//             const newNode = tempDom.window.document.body.firstElementChild
//             if (newNode) {
//                 el.replaceWith(newNode)
//             }
//         }
//     }

//     // ====== DELETE
//     for (const deleteHtml of ops.html.delete) {
//         const el = findElementByOuterHTML(deleteHtml)
//         if (el) {
//             el.remove()
//         }
//     }

//     // ====== INSERT
//     for (const insertOp of ops.html.insert) {
//         const el = findElementByOuterHTML(insertOp.after)
//         if (el) {
//             const tempDom = new JSDOM(insertOp.content)
//             const newNode = tempDom.window.document.body.firstElementChild
//             if (newNode && el.parentNode) {
//                 el.parentNode.insertBefore(newNode, el.nextSibling)
//             }
//         }
//     }

//     return doc.body.innerHTML
// }
