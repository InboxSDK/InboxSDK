/**
 * Bundled Gmail selector registry.
 *
 * Each key maps to an ORDERED list of candidates, tried one at a time until one
 * matches. An extension can supply overrides to this registry, which are PREPENDED
 * to the bundled chain.
 *
 * Selectors must be ordered by preference (which selector must be tried first),
 * not in chronological order.
 *
 * Never join a chain into one comma-separated selector: `querySelector('a, b')` picks
 * the first match in document order, which ignores this ranking.
 */
export const GMAIL_SELECTORS = {
  /**
   * The compose title-bar table.
   *
   * The selector without `Ht` matches everything the `Ht` one does, so it must
   * come second. Listed first, it would always win and `Ht` would never be tried.
   * Root: compose root.
   */
  'composeView.titleBarTable': [
    '.nH.Hy.aXJ table.cf.Ht',
    '.nH.Hy.aXJ table.cf',
  ],

  /**
   * The title-bar cell holding the compose window buttons; inside the table above,
   * but resolved independently of it.
   * Root: compose root.
   */
  'composeView.titleBarTd': [
    '.nH.Hy.aXJ table.cf.Ht td.Hm',
    '.nH.Hy.aXJ table.cf td.Hm',
  ],

  /**
   * The native title element. Stay at this depth: the code anchors on its PARENT
   * cell, not on the element itself.
   * Root: `composeView.titleBarTable`
   */
  'composeView.titleBarText': ['div.Hp'],

  /**
   * The three layers `setTitleBarColor()` paints.
   * Root: compose root.
   */
  'composeView.titleBarColorOuter': ['.nH.Hy.aXJ .pi > .l.o'],
  'composeView.titleBarColorBody': ['.nH.Hy.aXJ .l.m'],
  'composeView.titleBarColorBodyInner': ['.nH.Hy.aXJ .l.m > .l.n'],

  /**
   * The title-bar button that minimizes the compose window, or restores it
   * while it is minimized.
   * Root: compose root.
   */
  'composeView.minimizeButton': [
    // Prefer legacy <img>; fall back to newer <button class="Hl">.
    '.Hm > img',
    '.Hm .Hl',
    // Gmail swaps Hl for Hk while the compose window is minimized.
    '.Hm .Hk',
  ],

  /**
   * The title-bar button that switches the compose window between the mole
   * and fullscreen.
   * Root: compose root.
   */
  'composeView.fullscreenButton': [
    // Prefer legacy <img> titlebar controls; fall back to newer <button class="Hq">.
    '.Hm > img:nth-of-type(2)',
    '.Hm .Hq',
  ],

  /**
   * The title-bar button that closes the compose window.
   * Root: compose root.
   */
  'composeView.closeButton': [
    // Prefer legacy <img> titlebar controls; fall back to newer <button class="Ha">.
    '.Hm > img:nth-of-type(3)',
    '.Hm .Ha',
  ],

  /**
   * The input holding the compose id.
   * Root: compose root.
   */
  'composeView.composeIdInput': ['input[name="composeid"]'],

  /**
   * The input holding the draft's message id.
   * Root: compose root.
   */
  'composeView.draftIdInput': ['input[name="draft"]'],

  /**
   * The input holding the legacy id of the thread a reply belongs to.
   * Root: compose root.
   */
  'composeView.legacyThreadIdInput': ['input[name="lts"]'],

  /**
   * The subject input.
   * Root: compose root.
   */
  'composeView.subjectInput': ['input[name=subjectbox]'],

  /**
   * The input holding the from address.
   * Root: compose root.
   */
  'composeView.fromInput': ['input[name="from"]'],

  /**
   * The input holding the id of the message a reply answers.
   * Root: compose root.
   */
  'composeView.replyTargetMessageIdInput': ['input[name="rm"]'],

  /**
   * The native Send button, not Send and Archive or an SDK button.
   * Root: compose root.
   */
  'composeView.sendButton': [
    '.IZ .Up div > div[role=button]:not(.Uo):not([aria-haspopup=true]):not([class^=inboxsdk_])',
  ],

  /**
   * The button beside Send that opens the schedule send menu.
   * Root: compose root.
   */
  'composeView.scheduleSendButton': ['[selector="scheduledSend"]'],

  /**
   * The more send options button beside Send; Enter on it opens the schedule
   * send menu.
   * Root: compose root.
   */
  'composeView.moreSendOptionsButton': ['.hG'],

  /**
   * The menu button in the send button group, matched the way
   * `composeView.sendButton` is. Its parent holds both Send and this button.
   * Root: compose root.
   */
  'composeView.sendButtonGroupMenuButton': [
    '.IZ .Up div > [role=button][aria-haspopup=true]:not([class^=inboxsdk_])',
  ],

  /**
   * The native Send and Archive button, present in replies.
   * Root: compose root.
   */
  'composeView.sendAndArchiveButton': [
    '.IZ .Up div > div[role=button].Uo:not([aria-haspopup=true]):not([class^=inboxsdk_])',
  ],

  /**
   * The discard draft button in the bottom toolbar.
   * Root: compose root.
   */
  'composeView.discardButton': ['.gU .oh'],

  /**
   * The editable message body.
   * Root: compose root.
   */
  'composeView.body': ['.Ap [g_editable=true]'],

  /**
   * The form at the top of the compose window, which holds the recipients.
   * Root: compose root.
   */
  'composeView.topForm': ['td > form'],

  /**
   * The form holding the compose window's metadata inputs.
   * Root: the `.aoP` ancestor of `composeView.body`.
   */
  'composeView.metadataForm': ['form.bAs'],

  /**
   * The scrolling area around the message body.
   * Root: compose root.
   */
  'composeView.scrollBody': ['table .GP'],

  /**
   * The formatting cell in the bottom toolbar; the SDK action toolbar goes
   * before it.
   * Root: compose root.
   */
  'composeView.formattingArea': ['.oc'],

  /**
   * The formatting toolbar that opens above the bottom toolbar.
   * Root: compose root.
   */
  'composeView.formattingToolbar': ['.aX'],

  /**
   * The arrow under the formatting toolbar.
   * Root: `composeView.formattingToolbar`.
   */
  'composeView.formattingToolbarArrow': ['.aA4'],

  /**
   * The icon of the button that shows and hides the formatting toolbar. The
   * code walks up to its `role=button` ancestor, so stay at the icon.
   * Root: compose root.
   */
  'composeView.formattingToolbarToggleIcon': ['[role=button] .dv'],

  /**
   * The insert more area, which is shifted when SDK buttons move the
   * formatting area.
   * Root: compose root.
   */
  'composeView.insertMoreArea': ['.eq'],

  /**
   * The element inside `composeView.scrollBody` that scrolls the message body.
   * Root: compose root or `composeView.scrollBody`.
   */
  'composeView.bodyScrollContainer': ['.qz'],

  /**
   * The bottom toolbar container holding Gmail's own buttons, measured to tell
   * whether Gmail has grouped them.
   * Root: compose root.
   */
  'composeView.nativeToolbarButtonsContainer': ['.bAK'],

  /**
   * Gmail's own bottom toolbar buttons, measured against their container.
   * Root: `composeView.nativeToolbarButtonsContainer`.
   */
  'composeView.nativeToolbarButtons': ['.wG'],

  /**
   * The table that lays out the bottom toolbar.
   * Root: compose root.
   */
  'composeView.bottomBarTable': ['.aoP .aDh > table'],

  /**
   * The status area at the bottom of the compose window, which status bars are
   * added to.
   * Root: compose root.
   */
  'composeView.statusArea': ['.aDg .aDj > .aDh'],

  /**
   * The native status bar of an inline reply, which SDK status bars are
   * inserted into.
   * Root: compose root.
   */
  'composeView.inlineReplyStatusBar': ['.iN > tbody .aDj .aDh .IZ'],

  /**
   * Gmail's own status bar, hidden while an SDK status bar replaces it.
   * Root: `composeView.statusArea`.
   */
  'composeView.nativeStatusBar': ['table'],

  /**
   * The focusable elements in the status area, including SDK status bars.
   * Root: `composeView.statusArea`.
   */
  'composeView.statusAreaTabbables': ['[tabindex]'],

  /**
   * The compose table that SDK compose notices are inserted into.
   * Root: compose root.
   */
  'composeView.noticeContainer': ['.iN'],

  /**
   * The pop out item in an inline reply's response type menu.
   * Root: compose root.
   */
  'composeView.popOutMenuItem': [
    '.M9 > [role=menu]:first-child > .SK > [role=menuitem]:last-child',
  ],

  /**
   * The edit subject item in a reply's response type menu.
   * Root: compose root.
   */
  'composeView.editSubjectMenuItem': [
    'div.J-M.jQjAxd.HX[role=menu] > div.SK.AX > [role=menuitem]:nth-last-child(2)',
  ],

  /**
   * The dots button that shows the trimmed quoted content of a reply.
   * Root: compose root.
   */
  'composeView.showTrimmedContentButton': ['.ajR'],

  /**
   * The from address menu, whose children are the address choices.
   * Root: compose root.
   */
  'composeView.fromChoiceMenu': [
    'div.J-M.jQjAxd.J-M-awS[role=menu] > div.SK.AX',
  ],

  /**
   * The from address choices; each one's `value` is the address.
   * Root: `composeView.fromChoiceMenu`.
   */
  'composeView.fromChoiceItems': [':scope > div[value][role=menuitem]'],

  /**
   * The icon of a reply's response type button; its class changes between
   * reply and forward.
   * Root: compose root.
   */
  'composeView.responseTypeIcon': ['.J-J5-Ji .J-JN-M-I-Jm > img'],

  /**
   * The forward icon in the response type button; present only on forwards.
   * Root: compose root.
   */
  'composeView.forwardIcon': ['.Un.J-JN-M-I .mI'],

  /**
   * An element whose presence marks the compose as a reply.
   * Root: compose root.
   */
  'composeView.replyMarker': ['.HQ'],

  /**
   * The first column of the table holding `composeView.formattingArea`; the
   * SDK action toolbar's columns are inserted after it.
   * Root: that table.
   */
  'composeView.formattingAreaColumn': ['colgroup col'],

  /**
   * The Cc link that opens the Cc row.
   * Root: compose root.
   */
  'composeView.ccLink': ['span.pE[role=link]'],

  /**
   * The Bcc link that opens the Bcc row.
   * Root: compose root.
   */
  'composeView.bccLink': ['span.pB[role=link]'],

  /**
   * The Cc link in the old recipient fields.
   * Root: compose root.
   */
  'composeView.legacyCcLink': ['span.aB.gQ.pE'],

  /**
   * The Bcc link in the old recipient fields.
   * Root: compose root.
   */
  'composeView.legacyBccLink': ['span.aB.gQ.pB'],

  /**
   * The text input of a To, Cc or Bcc row, which addresses are pasted into.
   * Root: the row's `[role=listbox]`.
   */
  'composeView.recipientInput': [
    'input[role=combobox][aria-autocomplete=list]',
  ],

  /**
   * The remove buttons on the address chips of a To, Cc or Bcc row.
   * Root: the row's `[role=listbox]`.
   */
  'composeView.recipientChipRemoveButtons': [
    'div[role=option][data-name] div.afX[aria-label]',
  ],

  /**
   * The text area of a To, Cc or Bcc row in the old recipient fields.
   * Root: the row's `tr`.
   */
  'composeView.legacyRecipientTextarea': ['textarea.vO'],

  /**
   * The remove buttons on the address chips in the old recipient fields.
   * Root: the row's `tr`.
   */
  'composeView.legacyRecipientChipRemoveButtons': ['.vR .vM'],

  /**
   * The collapsed recipients summary; focusing it opens the recipient rows.
   * Root: compose root.
   */
  'composeView.recipientsSummary': ['div.aoD.hl'],

  /**
   * The file drop zones over inline replies while a file is dragged.
   * Root: `document`.
   */
  'composeView.inlineReplyDropzones': ['body > .aC7:not(.aWP)'],

  /**
   * The file drop zones over compose windows while a file is dragged.
   * Root: `document`.
   */
  'composeView.windowDropzones': ['body > .aC7.aWP'],

  /**
   * The button groups of the main toolbar.
   * Root: `toolbar.mainToolbar`.
   */
  'toolbar.sections': ['.G-Ni'],

  /**
   * The buttons directly inside the main toolbar's sections.
   * Root: `toolbar.mainToolbar`.
   */
  'toolbar.sectionButtons': ['.G-Ni > [role=button]'],

  /**
   * Native button used to identify the Inbox-state toolbar section.
   * Root: one `.G-Ni` section.
   */
  'toolbar.archiveSectionButton': [
    '.ar9',
    '.aFh',
    '.aFj',
    '.lR',
    '.nN',
    '.nX',
    '.aFk',
  ],

  /**
   * Native checkbox used to identify the selection toolbar section.
   * Root: one `.G-Ni` section.
   */
  'toolbar.checkboxSectionButton': ['.T-Jo-auh'],

  /**
   * Primary native buttons or icon descendants in Gmail's Move/Label section.
   * Root: one `.G-Ni` section.
   */
  'toolbar.moveSectionButton': ['.asb', '.ase', '.ns', '.mw', '.bq5'],

  /**
   * Gmail search threads retain `.aFj` around "Move to Inbox" when Material
   * SVG icons replace the legacy `.bq5` descendant.
   * Root: one `.G-Ni` section. Kept separate so a real Move section wins.
   */
  'toolbar.moveSectionFallbackButton': ['.aFj'],

  /**
   * The toolbar's More menus; the open one is the one not hidden.
   * Root: `document`.
   */
  'toolbar.moreMenus': ['.J-M.aX0.aYO.jQjAxd'],

  /**
   * Body of an open message.
   * Root: message element.
   */
  'messageView.body': ['div.ii.gt', '.adP'],

  /**
   * Message body carrying the legacy `m<hex>` id class. Narrower than
   * `messageView.body` on purpose — the `.adP` element does not carry that class.
   * Root: message element.
   */
  'messageView.legacyIdBody': ['div.ii.gt'],

  /**
   * Element carrying the thread's legacy id attribute.
   * Root: thread element.
   */
  'threadView.idElement': ['[data-legacy-thread-id]'],

  /**
   * Element carrying the thread's permanent id attribute.
   * Root: thread element.
   */
  'threadView.permanentIdElement': ['[data-thread-perm-id]'],

  /**
   * A message's open "more actions" menu. Gmail renders it outside
   * the message, so a match may belong to another message.
   * Root: `document.body`.
   */
  'messageView.openMoreMenu': [
    // 2026 message header. Gmail keeps a closed copy of the menu in `<body>`
    // for every expanded message, so match a class only the open menu has
    'div.tB5Jxf-M-X-ql-Kq ul.aqdrmf-Kf',
    // 2023-11-16 thread-view redesign
    'div.nH.a98.iY > div.nH .aHU .b7.J-M[aria-haspopup=true]',
    // 2022-11-23, same shape under an extra `td >`
    'td > div.nH.a98.iY > div.nH .aHU .b7.J-M[aria-haspopup=true]',
    // pre-2023 `.if` layout
    'td > div.nH.if > div.nH.aHU div.b7.J-M[aria-haspopup=true]',
  ],

  /**
   * The "more actions" button that opens `messageView.openMoreMenu`.
   * Only present while the message is expanded.
   * Root: message element.
   */
  'messageView.moreButton': [
    // 2026 message header. Gmail adds `aria-expanded` only once the menu has
    // been opened, so the selector must not require it
    'button.Wsq5Cf',
    'tr.acZ div.T-I.J-J5-Ji.aap.L3[role=button][aria-haspopup]',
  ],

  /**
   * The sender's span in a message header; carries the `email` and `name`
   * attributes the contact is built from.
   * Root: message element.
   */
  'messageView.senderSpan': ['td.gF span[email]'],

  /**
   * The message's date element; the full date is read from its `title`,
   * not its text.
   * Root: message element.
   */
  'messageView.dateElement': ['.ads .gK .g3'],

  /**
   * The element carrying the message's sync id in `data-message-id`.
   * Root: message element.
   */
  'messageView.syncIdElement': ['[data-message-id]'],

  /**
   * The element carrying `data-legacy-message-id`. The SDK also writes that
   * attribute onto `messageView.syncIdElement`, so a selector must match both.
   * Root: message element.
   */
  'messageView.legacyIdElement': ['[data-legacy-message-id]'],

  /**
   * The header span attachment icons are added to, in an expanded message.
   * Root: message element.
   */
  'messageView.attachmentIconSlot': ['td.gH div.gK span'],

  /**
   * The header span attachment icons are added to, in a collapsed message.
   * Root: message element.
   */
  'messageView.attachmentIconSlotCollapsed': ['.adf.ads td.gH span'],

  /**
   * The container that holds an inline reply; watched for its class change.
   * Root: message element.
   */
  'messageView.replyContainer': ['.ip'],

  /**
   * The sender heading of an expanded message; a hovered contact inside it is
   * the sender, and one outside it a recipient.
   * Root: message element.
   */
  'messageView.senderHeading': ['h3.iw'],

  /**
   * Gmail's attachment area. The area the SDK builds carries the same class,
   * so this can also match that one.
   * Root: message element.
   */
  'messageView.attachmentArea': ['.hq'],

  /**
   * The element the SDK's own attachment area is inserted before.
   * Root: message element.
   */
  'messageView.attachmentAreaAnchor': [
    // 2026 message layout: Gmail puts its own attachment area before this
    'div.WhmR8e',
    // the element after the message body, in case that class changes
    '.ii.gt + div',
    '.hi',
  ],

  /**
   * The attachment cards in an attachment area.
   * Root: `messageView.attachmentArea`.
   */
  'messageView.attachmentCards': ['.aQH > span'],

  /**
   * The recipients' spans in a message header; each carries `email` and `name`.
   * Root: message element.
   */
  'messageView.recipientSpans': ['.hb span[email]'],

  /**
   * The contacts in the message details popup; each carries `email`, and
   * `name` when Gmail knows it.
   * Root: `document`.
   */
  'messageView.detailsContacts': ['.ajC [email]'],

  /**
   * The message details popup, kept in the DOM with `visibility: hidden` while
   * closed.
   * Root: message element.
   */
  'messageView.detailsPopup': ['.ajA.SK'],

  /**
   * The button that opens and closes the message details popup.
   * Root: message element.
   */
  'messageView.detailsButton': ['.ajy[aria-haspopup=true]'],

  /**
   * The thread's subject heading. Read for its text, or walked child by child
   * when it contains emoji images.
   * Root: thread element.
   */
  'threadView.subject': ['.ha h2'],

  /**
   * The list holding the thread's messages, which custom messages are
   * inserted into.
   * Root: thread element.
   */
  'threadView.messageList': ['[role=list]'],

  /**
   * The message element that contains the hidden messages notice.
   * Root: thread element.
   */
  'threadView.hiddenNoticeMessage': ['.adv'],

  /**
   * The span holding the number of messages Gmail has hidden; read as a number.
   * Root: `threadView.hiddenNoticeMessage`.
   */
  'threadView.hiddenNoticeCount': ['.adx span'],

  /**
   * Where a stand-in notice is inserted when Gmail renders no native one.
   * Root: `threadView.hiddenNoticeMessage`.
   */
  'threadView.hiddenNoticeSlot': ['.G3'],

  /**
   * The container an app's thread label is appended to, and re-appended to
   * whenever Gmail removes it.
   * Root: thread element.
   */
  'threadView.labelContainer': ['.ha .J-J5-Ji'],

  /**
   * The subject wrapper that subject buttons are added to.
   * Root: thread element.
   */
  'threadView.subjectParent': ['.V8djrc.byY'],

  /**
   * The messages container, whose last message footer holds footer buttons.
   * Root: thread element.
   */
  'threadView.messagesContainer': ['div.nH .aHU'],

  /**
   * The toolbar beside the thread subject, which subject buttons are put in.
   * Root: thread element.
   */
  'threadView.subjectToolbar': ['.bHJ'],

  /**
   * An expanded message. Its PARENT is the container the message view stream
   * watches, so stay at this depth.
   * Root: thread element.
   */
  'threadView.openMessage': ['.h7'],

  /**
   * The expand-all icon. The code walks up to its `role=button` ancestor, so
   * stay at the image.
   * Root: thread element.
   */
  'threadView.expandAllButton': ['img.gx'],

  /**
   * The collapse-all icon. The code walks up to its `role=button` ancestor, so
   * stay at the image.
   * Root: thread element.
   */
  'threadView.collapseAllButton': ['img.gq'],

  /**
   * The subject container the notice bar is inserted into, in the current
   * thread view.
   * Root: thread element.
   */
  'threadView.subjectContainer': [
    // 2023-11-16 thread-view redesign
    '* > .nH',
  ],

  /**
   * The subject container the notice bar is inserted into, in the thread
   * views that predate the redesign.
   * Root: thread element.
   */
  'threadView.subjectContainerLegacy': [
    // 2018 layout
    '.if > .nH',
    // 2022-10-21 layout
    '.a98.iY > .nH',
    // 2022-10-12 layout
    '.PeIF1d > .nH',
  ],

  /**
   * The collapsed messages folded behind a "N older messages" row.
   * Root: thread element.
   */
  'threadView.superCollapsedMessages': ['.kQ'],

  /**
   * The bars under the last message that hold Reply and Forward; one can be
   * hidden.
   * Root: thread element.
   */
  'threadView.bottomReplyToolbars': ['.amn'],

  /**
   * The open thread's container in the main content.
   * Root: `document`.
   */
  'threadView.container': [
    '[role=main] .g.id table.Bs > tr',
    // 2023-11-16 thread-view redesign
    '[role=main] .g.id .a98.iY',
  ],

  /**
   * The element holding the list toolbar and the thread list.
   * Root: the row list element container.
   */
  'routeView.rowListWrapper': ['.bGI.nH'],

  /**
   * The toolbar above the thread list.
   * Root: `routeView.rowListWrapper`.
   */
  'routeView.listToolbar': ['[gh=tm]', '.G-atb'],

  /**
   * Gmail's refresh button in thread lists.
   * Root: `toolbar.pageToolbar`.
   */
  'routeView.refreshButton': ['div.T-I.nu'],

  /**
   * The containers Gmail adds each thread list table to.
   * Root: the row list element container.
   */
  'rowListView.tableParents': ['div.Cp'],

  /**
   * The column elements of a thread list table, whose widths are kept in sync.
   * Root: a child of `rowListView.tableParents`.
   */
  'rowListView.columns': ['table.cf > colgroup > col'],

  /**
   * The left nav column.
   * Root: `document`.
   */
  'leftNav.root': ['.aeN'],

  /**
   * The left nav when Gmail shows the app menu
   * https://support.google.com/mail/answer/11555490
   * Root: `document`.
   */
  'leftNav.appMenu': ['.aeN.WR.a6o.anZ.nH.oy8Mbf[role=navigation]'],

  /**
   * The app menu container, which holds the menu items and their panels.
   * Root: `document`.
   */
  'appMenu.container': ['.aqk.aql.bkL'],

  /**
   * The main menu button in the Gmail header; its `aria-expanded` is read.
   * Root: `document`.
   */
  'appMenu.burgerButton': [
    'header[role="banner"] > div > div > div[aria-expanded]',
  ],

  /**
   * The app header, which toggles into panel-less mode with the app menu.
   * Root: `document`.
   */
  'appMenu.header': ['.oy8Mbf.qp'],

  /**
   * The first item in the app menu, which Gmail shows only when Chat or Meet is
   * on.
   * Root: `document`.
   */
  'appMenu.firstItem': ['div[role=navigation] > :nth-child(1).Xa'],

  /**
   * The app menu nav while the main menu button has hidden its collapsible
   * panel.
   * Root: `document`.
   */
  'appMenu.collapsedNav': ['div[role=navigation].aBA'],

  /**
   * The Chat item in the app menu, which Gmail shows only when Chat is on.
   * Root: `document`.
   */
  'appMenu.chatItem': ['div[role=navigation] > .ao4'],

  /**
   * An app menu item. The SDK builds its own from the first candidate's
   * classes, so candidates are classes only.
   * Root: `appMenu.container`.
   */
  'appMenu.item': ['.Xa'],

  /**
   * An app menu item's icon, built like `appMenu.item`. Gmail build 20261130
   * shows it only with `VYYVGd`.
   * Root: `appMenu.item`.
   */
  'appMenu.itemIcon': ['.V6.CL.VYYVGd', '.V6.CL'],

  /**
   * An app menu item's heading, built like `appMenu.item`.
   * Root: `appMenu.item`.
   */
  'appMenu.itemHeading': ['.apW'],

  /**
   * The Hangouts buttons at the bottom of the left nav.
   * Root: `document`.
   */
  'leftNav.gtalkButtons': ['.aeN .aj5.J-KU-Jg'],

  /**
   * This selector matches the app menu if it is or will be present, otherwise if
   * we're in a mode of Gmail without the app menu, then this might match the
   * collapsible panel left nav menu instead. We wait for this selector so we can
   * know when the app menu is ready or if it will never be ready.
   * Root: `document`.
   */
  'leftNav.appMenuOrNavMenuFallback': ['.aeN.WR.nH.oy8Mbf[role=navigation]'],

  /**
   * The right-hand column holding the companion sidebar. Both the panel and the
   * icon rail live inside it.
   * Root: `document`.
   */
  'companionSidebar.column': ['div.aUx'],

  /**
   * The companion sidebar panel, where a companion's content opens: Calendar,
   * Keep and add-on panels.
   * Root: `document`.
   */
  'companionSidebar.panel': ['.brC-brG'],

  /**
   * The strip of icons on the right edge, holding Gmail's global icons and the
   * SDK's sidebar icons.
   * <div class="brC-aT5-aOt-Jw" role="complementary" aria-label="Side panel">
   * Root: `document`.
   */
  'companionSidebar.iconRail': ['.brC-aT5-aOt-Jw'],

  /**
   * The button at the bottom right that hides and shows the icon rail.
   * Root: `document`.
   */
  'companionSidebar.collapseButton': ['.aT5-aOt-I[role=button]'],

  /**
   * The add-on sidebar. Only for Gmailv1 + Gmailv2-before-2018-07-30?
   * Root: `document`.
   */
  'companionSidebar.legacyAddonSidebar': ['.no > .nn.bnl'],

  /**
   * The compose button in Gmail's integrated view.
   * Root: `document`.
   */
  'leftNav.composeButtonIntegrated': ['.aIH .aic div[role=button].L3'],

  /**
   * The compose button at the top of the left nav.
   * Root: `document`.
   */
  'leftNav.composeButton': ['[gh=cm]'],

  /**
   * The collapsible left panel with Compose and the labels, next to the app
   * menu.
   * Root: `appMenu.container`.
   */
  'leftNav.collapsiblePanelInAppMenu': ['.aqn.aIH'],

  /**
   * The collapsible left panel in Gmail's integrated view, with no app menu.
   * Root: `document`.
   */
  'leftNav.collapsiblePanelIntegrated': ['div[role=navigation] + div.aqn'],

  /**
   * The list of Gmail's own nav items (Inbox, Starred, Sent) in the integrated
   * view. Nav items added inline go here.
   * Root: `document`.
   */
  'leftNav.nativeItemListIntegrated': ['.yJ .wT > .n3'],

  /**
   * The list of Gmail's own nav items (Inbox, Starred, Sent). Nav items added
   * inline go here.
   * Root: `document`.
   */
  'leftNav.nativeItemList': ['.aeN .n3'],

  /**
   * A row in the list of Gmail's own nav items; its height shows the display
   * density.
   * Root: `document`.
   */
  'leftNav.nativeItem': ['.aim'],

  /**
   * The label of one of Gmail's own nav items; its text colour shows whether
   * the frame uses a dark theme.
   * Root: `document`.
   */
  'leftNav.nativeItemLabel': ['.aio'],

  /**
   * The content box inside one of Gmail's own nav items.
   * Root: `document`.
   */
  'leftNav.nativeItemContent': ['.TO .TN'],

  /**
   * The section beside the left nav that holds the current route.
   * Root: `document`.
   */
  'page.contentSection': ['div.nH.bkK > .nH'],

  /**
   * The container around the main content body.
   * Root: `document`.
   */
  'page.mainContentBody': ['.no > .nn.bkK'],

  /**
   * The container of the current route's content. Present on routes without
   * `[role=main]`, such as Contacts.
   * Root: `document`.
   */
  'page.mainContentContainer': ['div.aeF > div.nH'],

  /**
   * The element that scrolls the main content.
   * Root: `document`.
   */
  'page.scrollContainer': ['div.Tm.aeJ'],

  /**
   * The preview pane container in thread lists. Always present, but it has
   * content only in preview pane mode.
   * Root: `document`.
   */
  'routeView.previewPaneContainer': ['div[role=main] .aia'],

  /**
   * The open thread's container inside the preview pane.
   * Root: `routeView.previewPaneContainer`.
   */
  'routeView.previewPaneThreadContainer': [
    'table.Bs > tr',
    // 2023-11-30 thread-view redesign
    '.ao9:has(.a98.iY, .apa)',
  ],

  /**
   * The search box input in the Gmail header.
   * Root: `document`.
   */
  'search.input': ['form[role=search] input'],

  /**
   * The cell that holds the search suggestions box.
   * Root: `document`.
   */
  'search.suggestionsBoxParent': ['table.gstl_50 > tbody > tr > td.gssb_e'],

  /**
   * The container fullscreen compose windows are put in.
   * Root: `document`.
   */
  'compose.fullscreenContainer': ['.aSs .aSt'],

  /**
   * The page's main element. Gmail sets it only once the page has loaded, and
   * standalone compose windows render inside it.
   * Root: `document`.
   */
  'page.main': ['[role=main]'],

  /**
   * The account area on the right of the Gmail header.
   * Root: `document`.
   */
  'header.accountContainer': [
    'header[role="banner"] > div:nth-child(2) > div:nth-child(2)',
  ],

  /**
   * The signed-in user's name in the Google bar.
   * Root: `document`.
   */
  'header.accountName': ['div.gb_w div.gb_B .gb_D'],

  /**
   * The "Manage your Google Account" links in the account switcher; the first
   * one's siblings hold the current account's name, then its email address.
   * Root: `document`.
   */
  'header.accountSwitcherManageLinks': [
    '[role=banner] div[aria-label] div div a[href^="https://myaccount.google."]',
  ],

  /**
   * The other signed-in accounts in the account switcher; each holds the
   * account's name, then its email address.
   * Root: `document`.
   */
  'header.accountSwitcherOtherAccounts': [
    '[role=banner] div[aria-label] div > a[target="_blank"] > img + div',
  ],

  /**
   * The back button in a thread's toolbar.
   * Root: page toolbar.
   */
  'toolbar.backButton': ['.lS'],

  /**
   * The toolbar above the main content, for both thread lists and threads.
   * Root: `document`.
   */
  'toolbar.pageToolbar': ['[gh=tm]'],

  /**
   * The main toolbar, where the SDK adds its toolbar buttons.
   * Root: `toolbar.pageToolbar`, or a row list element.
   */
  'toolbar.mainToolbar': ['[gh=mtb]'],

  /**
   * The toolbar's "more" button, which opens the more menu.
   * Root: toolbar element.
   */
  'toolbar.moreButton': ['.nf[role=button]'],
} as const satisfies Record<string, readonly string[]>;

export type SelectorKey = keyof typeof GMAIL_SELECTORS;

/** Resolved candidates for every key. The merge builds new lists. */
export type SelectorCandidates = Record<SelectorKey, readonly string[]>;

/** Shape of the `selectors` object in a remote config. */
export type SelectorOverrides = Partial<Record<SelectorKey, readonly string[]>>;
