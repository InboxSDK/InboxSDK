import fs from 'fs';
import * as GSRP from './gmail-sync-response-processor';

describe('extractThreadsFromSearchResponse', () => {
  it('regular search request', () => {
    const data = fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/input-triggered-search-response-2018-01-25.json',
      'utf8',
    );

    const threads = GSRP.extractThreadsFromSearchResponse(data);

    expect(threads.length).toBe(12);
    expect(threads[0]).toEqual({
      subject: 'Introducing Comment Editing and @Mentions',
      snippet:
        '@Mentions, Conversations, and Editing for Comments Happy New Year! In 2017, users added millions of new Comments to Streak - the most pouplar type of content to add. In 2018, Comments are significantly',
      syncThreadID: 'thread-f:1589064200257780346',
      oldGmailThreadID: '160d7d788da7ba7a',
      extraMetaData: {
        snippet:
          'www.streak.com ) ( https://www.streak.com/careers ) @Mentions, \nConversations, and Editing for Comments Happy New Year',
        syncMessageData: [
          {
            date: 1516729798134,
            syncMessageID: 'msg-f:1590406465099407434',
            oldMessageID: '1777401cdeadbeef',
          },
        ],
      },
      rawResponse: {
        '1': {
          '1': 'Introducing Comment Editing and @Mentions',
          '2': '@Mentions, Conversations, and Editing for Comments Happy New Year! In 2017, users added millions of new Comments to Streak - the most pouplar type of content to add. In 2018, Comments are significantly',
          '3': '1516729798134',
          '4': 'thread-f:1589064200257780346',
          '5': [
            {
              '1': 'msg-f:1590406465099407434',
              '2': { '1': 1, '2': 'support@streak.com', '3': 'Streak.com' },
              '7': '1516729798134',
              '10': '@Mentions, Conversations, and Editing for Comments Happy New Year! In 2017, users added millions of new Comments to Streak - the most pouplar type of content to add. In 2018, Comments are significantly',
              '11': ['^a', '^all', '^smartlabel_notification', '^u'],
              '18': '1516729798411',
              '31': '1516729798411',
              '34': 2,
              '44': 0,
              '48': '1590406465099407434',
              '56': '1777401cdeadbeef',
            },
          ],
          '8': '1516731537162',
          '17': 0,
          '18': '1589064200257780346',
        },
        '2': '8058',
      },
    });
  });

  it('works for SDK triggered ajax request', () => {
    const data = fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/sdk-triggered-search-response-2018-01-25.json',
      'utf8',
    );

    const threads = GSRP.extractThreadsFromSearchResponse(data);

    expect(threads.length).toBe(1);
    expect(threads[0]).toEqual({
      subject: 'mail merge test 22222',
      snippet: 'dsafdsafdsafdsa ᐧ',
      syncThreadID: 'thread-f:1590533107145425147',
      oldGmailThreadID: '1612b56f16e6c0fb',
      rawResponse: {
        '1': {
          '1': 'mail merge test 22222',
          '2': 'dsafdsafdsafdsa ᐧ',
          '3': '1516850573718',
          '4': 'thread-f:1590533107145425147',
          '5': [
            {
              '1': 'msg-f:1590533107145425147',
              '2': {
                '1': 1,
                '2': 'inboxsdktestdataonly@gmail.com',
                '3': 'Jane Doe',
              },
              '7': '1516850573718',
              '10': 'dsafdsafdsafdsa ᐧ',
              '11': ['^all', '^f'],
              '18': '1516850573678',
              '31': '1516850573678',
              '34': 0,
              '44': 3,
              '48': '1590533107145425147',
            },
          ],
          '15': { '1': [{ '1': '', '2': 'oismail+test@gmail.com' }] },
          '17': 0,
          '18': '1590533107145425147',
        },
        '2': '9245',
      },
      extraMetaData: {
        snippet: '',
        syncMessageData: [
          { date: 1516850573718, syncMessageID: 'msg-f:1590533107145425147' },
        ],
      },
    });
  });
});

describe('extractThreadsFromThreadResponse', function () {
  it('works for input triggered ajax request', () => {
    const data = fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/thread-response-2018-03-08.json',
      'utf8',
    );

    const threads = GSRP.extractThreadsFromThreadResponse(data);
    expect(threads.length).toBe(1);
    expect((threads[0] as any).oldGmailThreadID).toBe('16207922dbd860d9');
    expect(threads[0].syncThreadID).toBe('thread-f:1594407458713395417');
    expect(threads[0].extraMetaData).toEqual({
      snippet: '',
      syncMessageData: [
        {
          syncMessageID: 'msg-f:1594407458713395417',
          date: 1520545443261,
          recipients: [
            {
              emailAddress: 'billingchanges@streak.com',
              name: 'Billing Changes',
            },
            { emailAddress: 'sales@streak.com', name: 'Sales Team' },
          ],
        },
      ],
    });
  });

  it('works for getThreadFromSyncThreadId response', () => {
    const data = fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/thread-response-2018-03-14.json',
      'utf8',
    );
    const threads = GSRP.extractThreadsFromThreadResponse(data);
    expect(threads.length).toBe(1);
    expect((threads[0] as any).oldGmailThreadID).toBe('1620d2f175a1a6c9');
    expect(threads[0].syncThreadID).toBe('thread-f:1594506202591635145');
    expect(threads[0].extraMetaData).toMatchObject({
      snippet: '',
      syncMessageData: [
        { syncMessageID: 'msg-f:1594506202591635145', date: 1520639612762 },
        { syncMessageID: 'msg-f:1594508744604132981', date: 1520642037014 },
        { syncMessageID: 'msg-f:1594509071530617554', date: 1520642348795 },
        { syncMessageID: 'msg-f:1594959172652759326', date: 1521071598675 },
      ],
    });
  });

  it('works on 2018-07-09 data', () => {
    const data = fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/fd-response-20180709.json',
      'utf8',
    );
    const threads = GSRP.extractThreadsFromThreadResponse(data);
    expect(threads.length).toBe(1);
    expect((threads[0] as any).oldGmailThreadID).toBe('1636109e7816ac5d');
    expect(threads[0].syncThreadID).toBe('thread-f:1600484990382419037');
    expect(threads[0].extraMetaData).toMatchObject({
      snippet:
        'Aleem M commented: is it currently implemented but not documented or is it implemwented on the streak side but not in sdk? on the threadRowView.addStatusText() ',
      syncMessageData: [
        { syncMessageID: 'msg-f:1600484990382419037', date: 1526341429121 },
      ],
    });
  });
});

it('replaceThreadsInSearchResponse works', () => {
  const originalSearchResponse = fs.readFileSync(
    __dirname +
      '/../../../../__tests__/gmail-sync-response-processor/input-triggered-search-response-2018-01-25.json',
    'utf8',
  );

  const replacementThreads = GSRP.extractThreadsFromSearchResponse(
    fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/sdk-triggered-search-response-2018-01-25.json',
      'utf8',
    ),
  );

  const responesShouldLookLike = JSON.parse(
    fs.readFileSync(
      __dirname +
        '/../../../../__tests__/gmail-sync-response-processor/replaced-threads-response-example-data-2018-01-25.json',
      'utf8',
    ),
  );

  const newResponse = GSRP.replaceThreadsInSearchResponse(
    originalSearchResponse,
    replacementThreads,
    { start: 0 },
  );
  expect(JSON.parse(newResponse)).toEqual(responesShouldLookLike);
});

describe('20220909 sectioned search responses (ViewType 123 / Most relevant)', () => {
  function makeMessageDescriptor(
    syncMessageID: string,
    date: number,
    oldMessageID?: string,
  ) {
    const md: any[] = new Array(56).fill(null);
    md[0] = syncMessageID;
    md[6] = String(date);
    if (oldMessageID) md[55] = oldMessageID;
    return md;
  }

  function makeThreadWrapper(opts: {
    subject: string;
    snippet: string;
    syncThreadID: string;
    oldGmailThreadID: string;
    syncMessageID: string;
    date: number;
    rank: number;
  }) {
    const descriptor: any[] = new Array(20).fill(null);
    descriptor[0] = opts.subject;
    descriptor[1] = opts.snippet;
    descriptor[2] = String(opts.date);
    descriptor[3] = opts.syncThreadID;
    descriptor[4] = [makeMessageDescriptor(opts.syncMessageID, opts.date)];
    descriptor[7] = String(opts.date);
    descriptor[19] = opts.oldGmailThreadID;
    return [descriptor, opts.rank];
  }

  function makeSectionedResponse(
    wrappers: any[] | null,
    snippetsMeta: any[],
    hasMore = wrappers && wrappers.length > 0 ? 1 : 0,
  ) {
    const res: any[] = new Array(20).fill(null);
    res[0] = 0;
    res[19] = [[2, wrappers, hasMore, snippetsMeta]];
    return JSON.stringify(res);
  }

  it('extracts threads from sectioned response at index 19', () => {
    const t1 = makeThreadWrapper({
      subject: 'First subject',
      snippet: 'First preview',
      syncThreadID: 'thread-f:1001',
      oldGmailThreadID: '1a252ebae2c7a8a7',
      syncMessageID: 'msg-f:1001',
      date: 1700000001000,
      rank: 302082,
    });
    const t2 = makeThreadWrapper({
      subject: 'Second subject',
      snippet: 'Second preview',
      syncThreadID: 'thread-f:1002',
      oldGmailThreadID: '1a285d31b38556c2',
      syncMessageID: 'msg-f:1002',
      date: 1700000002000,
      rank: 298266,
    });

    const response = makeSectionedResponse(
      [t1, t2],
      [
        ['Highlighted first snippet', 'Highlighted second snippet'],
        [[['msg-f:1001']], [['msg-f:1002']]],
      ],
    );

    const threads = GSRP.extractThreadsFromSearchResponse(response);
    expect(threads).toEqual([
      {
        subject: 'First subject',
        snippet: 'First preview',
        syncThreadID: 'thread-f:1001',
        oldGmailThreadID: '1a252ebae2c7a8a7',
        rawResponse: t1,
        extraMetaData: {
          snippet: 'Highlighted first snippet',
          syncMessageData: [
            {
              syncMessageID: 'msg-f:1001',
              oldMessageID: null,
              date: 1700000001000,
            },
          ],
        },
      },
      {
        subject: 'Second subject',
        snippet: 'Second preview',
        syncThreadID: 'thread-f:1002',
        oldGmailThreadID: '1a285d31b38556c2',
        rawResponse: t2,
        extraMetaData: {
          snippet: 'Highlighted second snippet',
          syncMessageData: [
            {
              syncMessageID: 'msg-f:1002',
              oldMessageID: null,
              date: 1700000002000,
            },
          ],
        },
      },
    ]);
  });

  it('returns empty array for empty sectioned response', () => {
    const emptyResponse = makeSectionedResponse(null, [], 0);
    expect(GSRP.extractThreadsFromSearchResponse(emptyResponse)).toEqual([]);
  });

  it('replaces and reorders threads in sectioned response without populating index 2 or 14', () => {
    const t1 = makeThreadWrapper({
      subject: 'First subject',
      snippet: 'First preview',
      syncThreadID: 'thread-f:1001',
      oldGmailThreadID: '1a252ebae2c7a8a7',
      syncMessageID: 'msg-f:1001',
      date: 1700000001000,
      rank: 302082,
    });
    const t2 = makeThreadWrapper({
      subject: 'Second subject',
      snippet: 'Second preview',
      syncThreadID: 'thread-f:1002',
      oldGmailThreadID: '1a285d31b38556c2',
      syncMessageID: 'msg-f:1002',
      date: 1700000002000,
      rank: 298266,
    });

    const originalResponse = makeSectionedResponse(
      [t1, t2],
      [
        ['Highlighted first snippet', 'Highlighted second snippet'],
        [[['msg-f:1001']], [['msg-f:1002']]],
      ],
    );

    const extracted = GSRP.extractThreadsFromSearchResponse(originalResponse);
    const replaced = JSON.parse(
      GSRP.replaceThreadsInSearchResponse(
        originalResponse,
        [...extracted].reverse(),
        { start: 0 },
      ),
    );

    expect(replaced[2]).toBeNull();
    expect(replaced[14]).toBeNull();
    expect(replaced[19][0][0]).toBe(2);
    expect(replaced[19][0][1].map((w: any) => w[0][3])).toEqual([
      'thread-f:1002',
      'thread-f:1001',
    ]);
    expect(replaced[19][0][1].map((w: any) => w[1])).toEqual([0, 1]);
    expect(replaced[19][0][3]).toEqual([
      ['Highlighted second snippet', 'Highlighted first snippet'],
      [[['msg-f:1002']], [['msg-f:1001']]],
    ]);
  });
});
