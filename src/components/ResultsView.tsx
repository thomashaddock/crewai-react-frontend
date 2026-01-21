// ResultsView - Dark mode with formatted sections and clickable links
import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, CircularProgress, Paper, IconButton, Divider } from '@mui/material';
import { ContentCopy, CheckCircle, Error as ErrorIcon, HourglassEmpty } from '@mui/icons-material';
import type { ExecutionStatus } from '../types';

interface ResultsViewProps {
  status: ExecutionStatus;
  result: string | Record<string, unknown> | null;
  error: string | null;
  startTime: number | null;
}

// Clean trailing punctuation from URLs
const cleanUrl = (url: string): string => {
  // Remove trailing punctuation that's not part of the URL
  return url.replace(/[)}\].,;:!?'"]+$/, '');
};

// Function to render text with clickable links
const renderTextWithLinks = (text: string): React.ReactNode[] => {
  // Match URLs
  const urlPattern = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = urlPattern.exec(text)) !== null) {
    // Add text before the URL
    if (match.index > lastIndex) {
      result.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex, match.index)}</span>);
    }

    // Clean and add the URL as a link
    const rawUrl = match[0];
    const cleanedUrl = cleanUrl(rawUrl);
    const trailingChars = rawUrl.slice(cleanedUrl.length);

    result.push(
      <a
        key={`link-${match.index}`}
        href={cleanedUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          color: '#5EEAD4',
          textDecoration: 'underline',
          fontWeight: 500,
          wordBreak: 'break-all',
        }}
      >
        {cleanedUrl}
      </a>
    );

    // Add back trailing punctuation as plain text
    if (trailingChars) {
      result.push(<span key={`trail-${match.index}`}>{trailingChars}</span>);
    }

    lastIndex = match.index + rawUrl.length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    result.push(<span key={`text-end`}>{text.slice(lastIndex)}</span>);
  }

  return result.length > 0 ? result : [<span key="empty">{text}</span>];
};

// Convert ALL CAPS or markdown headers to Title Case
const toTitleCase = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[#*_]/g, '')
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Parse and format the result into clean sections
const parseResult = (text: string): { title: string; sections: { heading: string; content: string }[] } => {
  const lines = text.split('\n');
  let title = '';
  const sections: { heading: string; content: string }[] = [];
  let currentSection: { heading: string; content: string[] } | null = null;
  
  // Sections we want to display
  const wantedSections = [
    'executive summary', 'exec summary', 'summary',
    'sentiment', 'sentiment analysis',
    'drivers', 'key drivers', 'engagement drivers',
    'ranked articles', 'articles', 'top articles', 'article rankings'
  ];
  
  // Sections to skip
  const skipSections = [
    'research task summary', 'task summary', 'methodology'
  ];

  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Check for main title (# TITLE or all caps first line)
    if (!title && (trimmedLine.startsWith('# ') || (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length > 10))) {
      title = toTitleCase(trimmedLine.replace(/^#+\s*/, ''));
      continue;
    }
    
    // Check for section headers (## or ### or ALL CAPS lines)
    const isHeader = trimmedLine.startsWith('##') || 
                     trimmedLine.startsWith('**') ||
                     (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length > 5 && trimmedLine.length < 100);
    
    if (isHeader) {
      const headerText = trimmedLine
        .replace(/^#+\s*/, '')
        .replace(/^\*\*/, '')
        .replace(/\*\*$/, '')
        .trim();
      
      const headerLower = headerText.toLowerCase();
      
      // Check if this is a section to skip
      if (skipSections.some(skip => headerLower.includes(skip))) {
        currentSection = null;
        continue;
      }
      
      // Check if this is a wanted section
      const isWanted = wantedSections.some(wanted => headerLower.includes(wanted));
      
      if (isWanted || headerLower.includes('article') || headerLower.includes('summary') || headerLower.includes('sentiment') || headerLower.includes('driver')) {
        // Save previous section
        if (currentSection && currentSection.content.length > 0) {
          sections.push({
            heading: currentSection.heading,
            content: currentSection.content.join('\n').trim()
          });
        }
        
        currentSection = {
          heading: toTitleCase(headerText),
          content: []
        };
      }
      continue;
    }
    
    // Add content to current section
    if (currentSection && trimmedLine) {
      currentSection.content.push(line);
    } else if (!currentSection && trimmedLine && sections.length === 0 && title) {
      // Content before any section - add to executive summary
      if (!currentSection) {
        currentSection = { heading: 'Executive Summary', content: [] };
      }
      currentSection.content.push(line);
    }
  }
  
  // Don't forget the last section
  if (currentSection && currentSection.content.length > 0) {
    sections.push({
      heading: currentSection.heading,
      content: currentSection.content.join('\n').trim()
    });
  }
  
  // If no sections were found, just show the whole thing as content
  if (sections.length === 0 && text.trim()) {
    sections.push({
      heading: 'Results',
      content: text.trim()
    });
  }
  
  return { title, sections };
};

const ResultsView: React.FC<ResultsViewProps> = ({ status, result, error, startTime }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === 'running' && startTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setElapsedSeconds(elapsed);
      }, 1000);
      return () => clearInterval(interval);
    } else if (status !== 'running') {
      setElapsedSeconds(0);
    }
  }, [status, startTime]);

  // Scroll to top when new results arrive
  useEffect(() => {
    if (scrollRef.current && result) {
      scrollRef.current.scrollTop = 0;
    }
  }, [result]);

  const copyToClipboard = () => {
    const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatResult = (res: string | Record<string, unknown> | null): string => {
    if (!res) return '';
    if (typeof res === 'string') return res;
    const content = res.result || res.output || res.content || res;
    if (typeof content === 'string') return content;
    return JSON.stringify(content, null, 2);
  };

  // Idle state
  if (status === 'idle') {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
        <Box sx={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)', mb: 3 }}>
          <HourglassEmpty sx={{ fontSize: 40, color: '#64748B' }} />
        </Box>
        <Typography variant="h3" sx={{ color: '#94A3B8', mb: 1 }}>Ready</Typography>
        <Typography variant="body2" sx={{ color: '#64748B' }}>Enter a query above to get started</Typography>
      </Box>
    );
  }

  // Running state
  if (status === 'running') {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
        <Box sx={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #134E4A 0%, #0D9488 100%)', mb: 3, animation: 'pulse 2s ease-in-out infinite', '@keyframes pulse': { '0%, 100%': { opacity: 1, transform: 'scale(1)' }, '50%': { opacity: 0.7, transform: 'scale(1.05)' } } }}>
          <CircularProgress size={40} sx={{ color: 'white' }} />
        </Box>
        <Typography variant="h3" sx={{ color: '#5EEAD4', mb: 1 }}>Processing...</Typography>
        <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2 }}>Your query is being analyzed</Typography>
        <Typography variant="h4" sx={{ color: '#F1F5F9', fontFamily: 'monospace', bgcolor: '#1E293B', px: 2, py: 1, borderRadius: 2 }}>{elapsedSeconds}s</Typography>
      </Box>
    );
  }

  // Failed state
  if (status === 'failed') {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
        <Box sx={{ width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)', mb: 3 }}>
          <ErrorIcon sx={{ fontSize: 40, color: 'white' }} />
        </Box>
        <Typography variant="h3" sx={{ color: '#FCA5A5', mb: 1 }}>Error</Typography>
        <Paper elevation={0} sx={{ p: 2, bgcolor: 'rgba(220, 38, 38, 0.15)', border: '1px solid rgba(220, 38, 38, 0.3)', borderRadius: 2, maxWidth: '100%' }}>
          <Typography variant="body2" sx={{ color: '#FCA5A5' }}>{error || 'An unknown error occurred'}</Typography>
        </Paper>
      </Box>
    );
  }

  // Completed state - formatted sections
  const formattedResult = formatResult(result);
  const { title, sections } = parseResult(formattedResult);

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderBottom: '1px solid rgba(51, 65, 85, 0.5)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircle sx={{ color: '#34D399', fontSize: 24 }} />
          <Typography variant="h4" sx={{ color: '#F1F5F9', fontWeight: 600 }}>Results</Typography>
        </Box>
        <IconButton onClick={copyToClipboard} size="small" sx={{ color: copied ? '#34D399' : '#94A3B8', '&:hover': { bgcolor: 'rgba(13, 148, 136, 0.1)' } }}>
          {copied ? <CheckCircle fontSize="small" /> : <ContentCopy fontSize="small" />}
        </IconButton>
      </Box>

      {/* Scrollable formatted results */}
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 3,
          '&::-webkit-scrollbar': { width: '8px' },
          '&::-webkit-scrollbar-track': { background: '#1E293B' },
          '&::-webkit-scrollbar-thumb': { background: '#475569', borderRadius: '4px' },
        }}
      >
        {/* Main Title */}
        {title && (
          <Typography
            variant="h2"
            sx={{
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '1.5rem',
              mb: 3,
              pb: 2,
              borderBottom: '1px solid rgba(94, 234, 212, 0.3)',
            }}
          >
            {title}
          </Typography>
        )}

        {/* Sections */}
        {sections.map((section, index) => (
          <Box key={index} sx={{ mb: 4 }}>
            <Typography
              variant="h3"
              sx={{
                color: '#5EEAD4',
                fontWeight: 600,
                fontSize: '1.1rem',
                mb: 1.5,
              }}
            >
              {section.heading}
            </Typography>
            <Typography
              component="div"
              sx={{
                fontFamily: '"SF Pro Text", "Inter", -apple-system, sans-serif',
                fontSize: '0.95rem',
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                color: '#FFFFFF',
                '& a': {
                  color: '#5EEAD4',
                  textDecoration: 'underline',
                  fontWeight: 500,
                  '&:hover': { color: '#99F6E4' },
                },
              }}
            >
              {renderTextWithLinks(section.content)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ResultsView;
