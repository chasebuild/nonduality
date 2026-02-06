import React from 'react';

import { Tag } from 'antd';

import { UserRole } from '@/gql/graphql';
import { convertRoleToColor, convertRoleToStr } from '@/utils';

type Props = {
  userRole: UserRole | undefined;
};

const roleBadgeStyle: React.CSSProperties = { textAlign: 'center', borderRadius: 20 };

const UserRoleTag = ({ userRole }: Props) => {
  return userRole ? (
    <Tag style={roleBadgeStyle} color={convertRoleToColor(userRole)}>
      {convertRoleToStr(userRole)}
    </Tag>
  ) : (
    <Tag color="default" style={roleBadgeStyle}>
      Member
    </Tag>
  );
};

export default UserRoleTag;
