import { Message } from "@/app/chat/page";
import { User } from "@/context/AppContext";
import React, { useEffect, useMemo, useRef } from "react";
import moment from "moment";
import { Check, CheckCheck } from "lucide-react";

interface ChatMessagesProps {
  selectedUser: string | null;
  messages: Message[] | null;
  loggedInUser: User | null;
}

const DecryptedMessageText = ({ text, sender, loggedInUserId }: { text: string, sender: string, loggedInUserId: string }) => {
  const [displayText, setDisplayText] = React.useState(text);

  React.useEffect(() => {
    if (!text?.startsWith("E2EE:")) return;

    const decrypt = async () => {
      try {
        const parts = text.replace("E2EE:", "").split("::");
        if (parts.length !== 2) return;
        
        const [senderEncrypted, receiverEncrypted] = parts;
        const storedPrivateKey = localStorage.getItem("chat_private_key");
        if (!storedPrivateKey) {
          setDisplayText("Encrypted Message (No Key Found)");
          return;
        }

        const { importPrivateKey, decryptMessage } = await import('@/utils/crypto');
        const privKey = await importPrivateKey(storedPrivateKey);
        
        // If I am the sender, decrypt the first part. If receiver, second part.
        const targetCipher = sender === loggedInUserId ? senderEncrypted : receiverEncrypted;
        
        const decrypted = await decryptMessage(privKey, targetCipher);
        setDisplayText(decrypted);
      } catch (e) {
        console.warn("Decryption failed (Likely key mismatch)");
        setDisplayText("Encrypted Message (Decryption Failed)");
      }
    };
    
    decrypt();
  }, [text, sender, loggedInUserId]);

  return <p className="mt-1">{displayText}</p>;
};

const ChatMessages = ({
  selectedUser,
  messages,
  loggedInUser,
}: ChatMessagesProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  //   seen feature
  const uniqueMessages = useMemo(() => {
    if (!messages) return [];
    const seen = new Set();
    return messages.filter((message) => {
      if (seen.has(message._id)) {
        return false;
      }
      seen.add(message._id);
      return true;
    });
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedUser, uniqueMessages]);
  return (
    <div className="flex-1 overflow-hidden">
      <div className="h-full max-h-[calc(100vh-215px)] overflow-y-auto p-2 space-y-2 custom-scroll">
        {!selectedUser ? (
          <p className="text-gray-400 text-center mt-20">
            Please select a user to start chatting 📩
          </p>
        ) : (
          <>
            {uniqueMessages.map((e, i) => {
              const isSentByMe = e.sender === loggedInUser?._id;
              const uniqueKey = `${e._id}-${i}`;

              return (
                <div
                  className={`flex flex-col gap-1 mt-2 ${
                    isSentByMe ? "items-end" : "items-start"
                  }`}
                  key={uniqueKey}
                >
                  <div
                    className={`rounded-lg p-3 max-w-sm ${
                      isSentByMe
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-white"
                    }`}
                  >
                    {e.messageType === "image" && e.image && (
                      <div className="relative group">
                        <img
                          src={e.image.url}
                          alt="shared image"
                          className="max-w-full h-auto rounded-lg"
                        />
                      </div>
                    )}

                    {e.text && (
                      <DecryptedMessageText 
                        text={e.text} 
                        sender={e.sender} 
                        loggedInUserId={loggedInUser?._id || ""} 
                      />
                    )}
                  </div>

                  <div
                    className={`flex items-center gap-1 text-xs text-gray-400 ${
                      isSentByMe ? "pr-2 flex-row-reverse" : "pl-2"
                    }`}
                  >
                    <span>{moment(e.createdAt).format("hh:mm A . MMM D")}</span>

                    {isSentByMe && (
                      <div className="flex items-center ml-1">
                        {e.seen ? (
                          <div className="flex items-center gap-1 text-blue-400">
                            <CheckCheck className="w-3 h-3" />
                            {e.seenAt && (
                              <span>{moment(e.seenAt).format("hh:mm A")}</span>
                            )}
                          </div>
                        ) : (
                          <Check className="w-3 h-3 text-gray-500" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </>
        )}
      </div>
    </div>
  );
};

export default ChatMessages;
